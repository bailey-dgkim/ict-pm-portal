# ICT PM Portal — DB 설계 ERD

> GitLab에서 Mermaid 다이어그램으로 렌더링됩니다.
> DBeaver나 코드에서 스키마가 바뀌면 마감 시 이 파일도 자동 업데이트됩니다.

---

## 버전 이력

| 버전 | 날짜 | 변경 내용 |
|------|------|-----------|
| v1.0 | 2026-03-31 | 최초 작성 — 10개 테이블 전체 설계 반영 |

---

## ERD 다이어그램

```mermaid
erDiagram

    %% ── 프로젝트 영역 ─────────────────────────────────────────

    projects {
        string  id          PK  "PRJ-XXXX"
        text    name            "프로젝트명"
        text    description
        string  status          "planning | active | closed"
        text    pm_name
        text    client
        text    budget
        text    start_date
        text    end_date
        text    created_at
        text    updated_at
    }

    project_risks {
        string  id          PK  "uuid[:8]"
        string  project_id  FK
        text    title
        text    description
        string  severity        "low | medium | high"
        string  probability     "low | medium | high"
        text    mitigation
        text    owner
        string  status          "open | closed"
        text    created_at
    }

    checklist_answers {
        int     id          PK  "autoincrement"
        string  project_id  FK
        string  item_id         "C01_01 등 체크리스트 항목 ID"
        string  main_answer     "yes | no"
        text    notes
    }

    checklist_conditionals {
        int     id          PK  "autoincrement"
        int     answer_id   FK
        string  field_id        "조건부 필드 ID"
        text    value_text      "JSON 직렬화 값"
    }

    %% ── 인원 관리 영역 ─────────────────────────────────────────

    persons {
        string  id                  PK  "CPM-XXXX"
        text    company
        text    name
        int     overall_progress        "0~100"
        int     current_milestone       "1 | 2 | 3"
        int     current_step
        text    last_updated
        jsonb   source_email            "이메일 원본 (발신자·제목·본문)"
        text    created_at
        text    updated_at
        text    project_name            "소속 프로젝트명 (2026-03-31 추가)"
        text    person_status           "active | departure_pending | departed"
        text    departure_progress      "신청완료 | 승인대기 | 처리중 | 완료"
        text    consent_doc_location    "개인정보동의서 파일 경로"
        text    llm_summary             "M1 AI 요약 결과"
    }

    milestones {
        int     id               PK  "autoincrement"
        string  person_id        FK
        int     milestone_number     "1=HKIM | 2=출입증 | 3=SRMS"
        string  status               "not_started | in_progress | completed"
        text    started_at
        text    completed_at
    }

    milestone_steps {
        int     id           PK  "autoincrement"
        int     milestone_id  FK
        int     step_number      "1 | 2 | 3"
        string  status           "not_started | in_progress | completed"
        text    completed_at
        jsonb   step_data         "단계별 가변 필드 (날짜·파일경로 등)"
    }

    %% ── AI Triage 영역 ─────────────────────────────────────────

    ai_triage {
        string  id          PK  "TRG-XXXX"
        text    title
        string  status          "draft | submitted"
        text    created_by
        text    created_at
        text    updated_at
    }

    ai_triage_answers {
        int     id           PK  "autoincrement"
        string  triage_id    FK
        string  question_id
        text    answer_value     "JSON 직렬화 값"
    }

    ai_triage_results {
        string  triage_id           PK  FK  "1:1 with ai_triage"
        string  risk_level                  "low | medium | high | critical"
        jsonb   ai_types                    "사용된 AI 유형 목록"
        text    recommended_pattern
        jsonb   required_controls           "필요 통제 목록"
        text    eval_plan
        text    ops_plan
        text    prd_text
        text    rule_version
        text    result_created_at
    }

    %% ── 관계 정의 ─────────────────────────────────────────────

    projects            ||--o{    project_risks          : "1 프로젝트 → N 리스크"
    projects            ||--o{    checklist_answers       : "1 프로젝트 → N 체크리스트 답변"
    checklist_answers   ||--o{    checklist_conditionals  : "1 답변 → N 조건부 필드"

    persons             ||--o{    milestones              : "1 인원 → N 마일스톤(최대 3)"
    milestones          ||--o{    milestone_steps         : "1 마일스톤 → N 단계(최대 3)"

    ai_triage           ||--o{    ai_triage_answers       : "1 트리아지 → N 질문 답변"
    ai_triage           ||--||    ai_triage_results       : "1 트리아지 → 1 결과"
```

---

## 테이블 요약

### 프로젝트 관리

| 테이블 | 행 수(예) | 설명 |
|--------|----------|------|
| `projects` | 수십 건 | PM이 관리하는 프로젝트 목록 |
| `project_risks` | 프로젝트당 0~N | 프로젝트별 리스크 항목 |
| `checklist_answers` | 프로젝트 × 75항목 | 7개 카테고리(C01~C07) 체크리스트 응답 |
| `checklist_conditionals` | 답변당 0~N | 조건부 입력 필드 값 |

### 협력사 인원 관리

| 테이블 | 행 수(예) | 설명 |
|--------|----------|------|
| `persons` | 수십~수백 건 | CPM-XXXX 협력사 인원 |
| `milestones` | 인원당 3개 고정 | HKIM / 출입증 / SRMS |
| `milestone_steps` | 마일스톤당 2~3개 | 각 마일스톤의 세부 단계 |

### AI 위험도 분류

| 테이블 | 설명 |
|--------|------|
| `ai_triage` | AI 트리아지 세션 (초안→제출) |
| `ai_triage_answers` | 각 질문에 대한 답변 |
| `ai_triage_results` | Claude API가 생성한 분석 결과 |

---

## 주요 설계 결정 사항

### JSONB를 쓴 이유
- `persons.source_email` — 이메일 원본 데이터는 필드 구조가 고정되어 있으나 검색 필요 없음
- `milestone_steps.step_data` — 단계마다 저장 필드가 달라서 (M1: 동의서 경로, M2: 카드번호 등) 고정 스키마로 만들기 어려움
- `ai_triage_results.ai_types` / `required_controls` — 항목 수가 가변적인 목록

### persons ↔ projects 직접 FK가 없는 이유
`persons.project_name`은 `projects.name`의 텍스트 복사본입니다.
FK로 연결하지 않은 이유: 협력사 인원은 프로젝트가 삭제되어도 이력이 남아야 하고,
한 인원이 프로젝트를 옮길 수 있어서 강한 참조 제약을 피했습니다.

---

*이 파일은 마감 시 자동 업데이트됩니다. 수동 편집 금지.*
