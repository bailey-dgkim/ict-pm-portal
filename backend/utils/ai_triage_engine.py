"""
AI Triage Rule Engine
순수 함수: answers(dict) -> triage result dict
rule_version: "1.0"
"""

RULE_VERSION = "1.0"

AI_TYPE_LABELS = {
    "classification": "분류",
    "extraction": "추출",
    "recommendation": "추천",
    "llm": "생성(LLM)",
    "anomaly": "이상탐지",
    "prediction": "예측",
    "rag": "사내지식Q&A(RAG)",
}


def _yn(val) -> bool:
    """'yes'/'no' -> bool. None/unknown -> False."""
    return str(val).lower() == "yes"


def calc_risk_level(answers: dict) -> tuple:
    """
    Returns (risk_level, rationale).
    High:   Q6=yes AND any of Q7/Q8/Q9/Q10=yes
    Medium: Q6=no  AND any of Q7/Q8/Q9/Q10=yes
    Low:    Q6=no  AND all  of Q7/Q8/Q9/Q10=no
    """
    q6 = _yn(answers.get("Q6"))
    q7 = _yn(answers.get("Q7"))
    q8 = _yn(answers.get("Q8"))
    q9 = _yn(answers.get("Q9"))
    q10 = _yn(answers.get("Q10"))
    high_impact = q7 or q8 or q9 or q10

    if q6 and high_impact:
        reasons = []
        if q7: reasons.append("금전 영향")
        if q8: reasons.append("권한/승인 영향")
        if q9: reasons.append("법무/컴플라이언스 영향")
        if q10: reasons.append("개인정보/안전 영향")
        rationale = f"AI 결과가 자동 실행되며 {', '.join(reasons)} 가능성이 있습니다."
        return "High", rationale

    if not q6 and high_impact:
        reasons = []
        if q7: reasons.append("금전")
        if q8: reasons.append("권한/승인")
        if q9: reasons.append("법무/컴플라이언스")
        if q10: reasons.append("개인정보/안전")
        rationale = f"자동 실행은 아니나 {', '.join(reasons)} 영향이 있어 중간 수준의 리스크입니다."
        return "Medium", rationale

    rationale = "자동 실행 없음, 금전/권한/법무/개인정보 영향 없음 — 저위험 케이스입니다."
    return "Low", rationale


def calc_recommended_pattern(answers: dict, ai_types: list, risk_level: str) -> str:
    patterns = []

    if "rag" in ai_types:
        patterns.append("RAG(검색증강생성) 아키텍처 권장: 벡터 DB + 검색 파이프라인 구성")

    if "llm" in ai_types and risk_level == "High":
        patterns.append("LLM + 가드레일(금칙어 필터, 민감정보 마스킹, JSON 스키마 강제)")
    elif "llm" in ai_types:
        patterns.append("LLM 프롬프트 엔지니어링 기반 구현")

    if any(t in ai_types for t in ["classification", "extraction", "prediction", "anomaly"]):
        patterns.append("전통 ML 우선 검토(XGBoost / 랜덤포레스트): 해석 가능성 + 운영 안정성")

    if _yn(answers.get("Q6")) and risk_level == "High":
        patterns.append("Tool 연동: 서버측 권한검증, 실행 전 확인, 감사로그")

    if not patterns:
        patterns.append("규칙 기반 또는 경량 ML 모델 우선 검토")

    return " / ".join(patterns)


def calc_required_controls(answers: dict, ai_types: list, risk_level: str) -> list:
    controls = []

    if risk_level == "High":
        controls += [
            "휴먼 승인(HITL): AI 결과 자동 적용 전 담당자 승인 단계 필수",
            "감사로그: 모든 AI 결정 이력 저장 (who/when/what/result)",
            "롤백 토글: AI 기능 즉시 비활성화 스위치 + Fallback 로직",
            "에스컬레이션: 신뢰도 임계값 미달 시 자동 에스컬레이션",
        ]

    if _yn(answers.get("Q12")):
        controls += [
            "PII 마스킹: AI 처리 전 개인정보 마스킹 또는 익명화",
            "로그 마스킹: 저장 로그에서 개인정보 필드 제외",
        ]

    if "rag" in ai_types:
        controls += [
            "출처 표기: 모든 응답에 참조 문서/청크 인용",
            "문서 범위 관리: 인가된 문서만 RAG 인덱스에 포함",
        ]

    if _yn(answers.get("Q6")) and risk_level == "High":
        controls += [
            "서버측 권한검증: Tool 실행 전 요청자 권한 재확인",
            "입력 검증: Tool 파라미터 화이트리스트 검증",
            "실행 전 확인: 고위험 작업은 2차 확인 또는 드라이런",
        ]

    if "llm" in ai_types:
        controls.append("금칙/민감정보 필터: 출력 후처리로 금칙어 및 민감정보 제거")
        if risk_level in ("High", "Medium"):
            controls.append("JSON 스키마 강제: structured output으로 응답 형식 고정")

    if not controls:
        controls.append("기본 모니터링: 호출 성공/실패율, 응답시간 추적")

    return controls


def calc_eval_plan(answers: dict) -> str:
    if _yn(answers.get("Q15")):
        return (
            "평가셋 200건 준비 가능 → 배포 전 정확도 / 금칙위반 0건 / 환각률 검증 필수.\n"
            "릴리즈 게이트: 금칙위반 0건, 목표 정확도 달성 시 배포 승인.\n"
            "회귀테스트: 릴리즈마다 동일 평가셋 재검증."
        )
    return (
        "평가셋 구성 우선 진행 필요 — 목표: 대표 케이스 200건 수집.\n"
        "수집 경로: 실제 사용 로그, 수동 라벨링, 현업 전문가 검토.\n"
        "평가셋 확보 전 프로덕션 배포 보류 권장."
    )


def calc_ops_plan(answers: dict) -> str:
    q16 = answers.get("Q16", "미정")
    q17 = answers.get("Q17", "미정")
    rollback = (
        "AI 기능 끄기 토글 준비 완료, Fallback: 기존 로직 또는 큐 대기"
        if _yn(answers.get("Q18"))
        else "롤백 토글 미준비 — 장애 시 즉각 대응 불가. 배포 전 Fallback 로직 구현 필요"
    )
    return (
        f"비용상한: {q16}원/월\n"
        f"지연시간 목표: p95 < {q17}초\n"
        f"모니터링 항목: 호출 건수, 실패율, 사용자 불만, 금칙 위반, 비용 추이, 드리프트\n"
        f"장애/롤백: {rollback}"
    )


def calc_prd_text(
    answers: dict,
    risk_level: str,
    rationale: str,
    ai_types: list,
    required_controls: list,
    eval_plan: str,
    ops_plan: str,
) -> str:
    q1 = answers.get("Q1", "")
    q3 = answers.get("Q3", "")
    q5 = answers.get("Q5", "")
    q12 = "예" if _yn(answers.get("Q12")) else "아니오"
    q13 = "예" if _yn(answers.get("Q13")) else "아니오"
    q14 = "예" if _yn(answers.get("Q14")) else "아니오"

    ai_type_labels = [AI_TYPE_LABELS.get(t, t) for t in ai_types]
    ai_types_str = ", ".join(ai_type_labels) if ai_type_labels else "미선택"
    eval_scope = "평가셋 기반 릴리즈" if _yn(answers.get("Q15")) else "평가셋 수집 후 릴리즈"

    controls_str = "\n".join(f"  - {c.split(':')[0]}" for c in required_controls)

    pii_policy = ""
    if _yn(answers.get("Q12")):
        pii_policy = "\n  PII 마스킹 및 로그 마스킹 적용 필수"

    return (
        f"[요구사항]\n"
        f"프로젝트명: {q1}\n"
        f"목적: {q3} 기능 구현\n"
        f"범위(MVP): {ai_types_str} 기반 구현, {eval_scope}\n"
        f"비범위: 모델 재학습, 장기 성능 모니터링\n"
        f"성공지표: {q5}\n\n"
        f"[리스크&대응]\n"
        f"등급: {risk_level}\n"
        f"근거: {rationale}\n"
        f"필수 대응:\n{controls_str}\n\n"
        f"[데이터&보안]\n"
        f"PII 포함: {q12}\n"
        f"외부 API 사용: {q13}\n"
        f"로그 저장: {q14}{pii_policy}\n"
        f"마스킹/보관 정책: (담당 보안팀과 협의 후 확정)\n\n"
        f"[평가/테스트]\n"
        f"{eval_plan}\n\n"
        f"[운영]\n"
        f"{ops_plan}"
    )


def run_triage(answers: dict) -> dict:
    """
    메인 룰 엔진 진입점.
    입력: answers (Q1~Q18 dict)
    출력: triage result dict
    """
    q11_raw = answers.get("Q11", [])
    ai_types = list(q11_raw) if isinstance(q11_raw, list) else ([q11_raw] if q11_raw else [])

    risk_level, risk_rationale = calc_risk_level(answers)
    recommended_pattern = calc_recommended_pattern(answers, ai_types, risk_level)
    required_controls = calc_required_controls(answers, ai_types, risk_level)
    eval_plan = calc_eval_plan(answers)
    ops_plan = calc_ops_plan(answers)
    prd_text = calc_prd_text(
        answers, risk_level, risk_rationale, ai_types,
        required_controls, eval_plan, ops_plan,
    )

    return {
        "risk_level": risk_level,
        "risk_rationale": risk_rationale,
        "ai_types": ai_types,
        "recommended_pattern": recommended_pattern,
        "required_controls": required_controls,
        "eval_plan": eval_plan,
        "ops_plan": ops_plan,
        "prd_text": prd_text,
        "rule_version": RULE_VERSION,
    }
