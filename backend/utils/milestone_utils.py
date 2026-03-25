"""마일즈스톤 진행률 계산 및 상태 전이 유틸리티."""
import pytz
from datetime import datetime
from typing import Tuple

KST = pytz.timezone('Asia/Seoul')

# (milestone_key, step_key) 순서 리스트 (총 8단계)
STEP_ORDER = [
    ('milestone_1_hkim',       'step_1'),  # M1S1
    ('milestone_1_hkim',       'step_2'),  # M1S2
    ('milestone_2_access_card','step_1'),  # M2S1
    ('milestone_2_access_card','step_2'),  # M2S2
    ('milestone_2_access_card','step_3'),  # M2S3
    ('milestone_3_srms',       'step_1'),  # M3S1
    ('milestone_3_srms',       'step_2'),  # M3S2
    ('milestone_3_srms',       'step_3'),  # M3S3
]

MILESTONE_STEPS = {
    1: ['step_1', 'step_2'],
    2: ['step_1', 'step_2', 'step_3'],
    3: ['step_1', 'step_2', 'step_3'],
}

MILESTONE_KEY = {
    1: 'milestone_1_hkim',
    2: 'milestone_2_access_card',
    3: 'milestone_3_srms',
}


def now_kst() -> str:
    return datetime.now(KST).strftime('%Y-%m-%d %H:%M:%S')


def calculate_progress(person: dict) -> int:
    """완료된 단계 수 / 8 * 100 (정수 반환)."""
    completed = sum(
        1 for mk, sk in STEP_ORDER
        if person.get(mk, {}).get(sk, {}).get('status') == 'completed'
    )
    return round(completed / len(STEP_ORDER) * 100)


def get_current_position(person: dict) -> Tuple[int, int]:
    """현재 진행 중인 (milestone_num, step_num) 반환. 모두 완료면 (3, 3)."""
    for idx, (mk, sk) in enumerate(STEP_ORDER):
        status = person.get(mk, {}).get(sk, {}).get('status', 'not_started')
        if status != 'completed':
            ms_num = idx // 3 + 1  # 근사값 대신 직접 매핑
            # 정확한 매핑
            ms_step_map = [
                (1, 1), (1, 2),
                (2, 1), (2, 2), (2, 3),
                (3, 1), (3, 2), (3, 3),
            ]
            return ms_step_map[idx]
    return (3, 3)


def advance_step(person: dict, milestone: int, step: int) -> dict:
    """
    지정된 step을 'completed'로 표시하고,
    다음 step을 'in_progress'로 설정. 마일즈스톤 완료도 처리.
    """
    now = now_kst()
    mk = MILESTONE_KEY[milestone]
    sk = f'step_{step}'

    # 현재 단계 완료 처리
    person[mk][sk]['status'] = 'completed'
    person[mk][sk]['completed_at'] = now

    # 다음 단계 결정
    ms_step_map = [
        (1, 1), (1, 2),
        (2, 1), (2, 2), (2, 3),
        (3, 1), (3, 2), (3, 3),
    ]
    current_idx = ms_step_map.index((milestone, step))
    next_idx = current_idx + 1

    if next_idx < len(ms_step_map):
        next_ms, next_step = ms_step_map[next_idx]
        next_mk = MILESTONE_KEY[next_ms]
        next_sk = f'step_{next_step}'

        # 다음 마일즈스톤 시작 처리
        if next_ms != milestone:
            person[next_mk]['status'] = 'in_progress'
            person[next_mk]['started_at'] = now
            # 현재 마일즈스톤 완료
            person[mk]['status'] = 'completed'
            person[mk]['completed_at'] = now

        person[next_mk][next_sk]['status'] = 'in_progress'
    else:
        # 모든 단계 완료 → 마지막 마일즈스톤 완료
        person[mk]['status'] = 'completed'
        person[mk]['completed_at'] = now

    # overall_status 갱신
    person['overall_status']['overall_progress'] = calculate_progress(person)
    nm, ns = get_current_position(person)
    person['overall_status']['current_milestone'] = nm
    person['overall_status']['current_step'] = ns
    person['overall_status']['last_updated'] = now

    return person


def get_milestone_status_summary(person: dict) -> dict:
    """각 마일즈스톤의 상태 요약 반환."""
    summary = {}
    for ms_num, mk in MILESTONE_KEY.items():
        ms_data = person.get(mk, {})
        steps = MILESTONE_STEPS[ms_num]
        completed_steps = sum(
            1 for sk in steps
            if ms_data.get(sk, {}).get('status') == 'completed'
        )
        summary[f'milestone_{ms_num}'] = {
            'status': ms_data.get('status', 'not_started'),
            'completed_steps': completed_steps,
            'total_steps': len(steps),
            'started_at': ms_data.get('started_at'),
            'completed_at': ms_data.get('completed_at'),
        }
    return summary
