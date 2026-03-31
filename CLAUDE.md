# ICT PM Portal — Claude 작업 지침서

## 프로젝트 개요
사내 ICT PM 업무 포털. 프로젝트/인원/체크리스트 관리가 핵심 기능.

- **경로**: `C:\Users\7278946\ict-pm-portal\`
- **GitHub**: bailey-dgkim/ict-pm-portal
  - 사내망에서 HTTPS push 차단됨 → 외부망(핫스팟) 또는 SSH 필요
- **백엔드**: FastAPI, port 8012 → `cd backend && python -m uvicorn main:app --reload --port 8012`
  - ⚠️ 포트 8003이 다른 프로세스(불명)에 의해 점유됨. 8012 고정 사용
  - 데이터: PostgreSQL (persons) + JSON 파일 (`backend/data/` — projects, checklists, pending_emails, activity_expenses)
- **프론트엔드**: React (react-scripts, NOT vite), port 3000 → `npm start`
  - proxy: `http://localhost:8012` (package.json)

---

## 파일 구조

```
ict-pm-portal/
├── backend/
│   ├── main.py                  # FastAPI 엔드포인트
│   ├── checklist_data.py        # 체크리스트 정의 (7카테고리, 75개 항목)
│   ├── models.py                # Pydantic 모델
│   ├── data_handler.py          # 프로젝트/인원 CRUD
│   └── utils/
│       ├── checklist_utils.py
│       ├── milestone_utils.py
│       └── email_parser.py
└── frontend/src/
    ├── pages/
    │   ├── ProcessManagementPage.jsx
    │   ├── PersonnelManagementPage.jsx
    │   ├── DashboardPage.jsx
    │   └── EnvironmentManagementPage.jsx
    └── components/
        └── ProcessManagement/
            ├── ChecklistMain.jsx         # accordion, expandedId 상태 관리
            ├── ChecklistItem.jsx         # controlled expand, no_is_positive 지원
            ├── SubQuestionsRenderer.jsx  # 재귀 서브질문 렌더링 (신규)
            ├── ConditionalField.jsx      # option_descriptions 지원
            ├── ChecklistProgress.jsx
            ├── ChecklistTabs.jsx
            └── ProjectSelector.jsx
```

---

## 체크리스트 데이터 스키마 (checklist_data.py)

### 구현 완료된 필드
- `no_is_positive: bool` — 아니오가 정상 케이스 (예: C01_02 국가핵심기술)
  - UI: 아니오→초록, 예→주황 (색상 반전)
- `when_yes_message: str` — Y 선택 시 안내 메시지 표시 (입력 없음)
- `sub_questions: list` — 중첩/조건부 세부 질문 (SubQuestionsRenderer가 재귀 처리)
- `option_descriptions: dict` — select 옵션별 설명 박스

### 데이터만 있고 렌더링 미구현된 필드
- `actions: list` — 버튼/링크 (C01_10 개발규모 산정)
- `investment_review_checklist: dict` — C01_12 ICT 투자심의 규정 표

### sub_questions 타입
- `yes_no` — 예/아니오 분기, `when_yes_items`로 하위 항목 연결
- `checklist` — 체크박스 목록

---

## 카테고리별 완료 현황

| 카테고리 | 코드 | 항목 수 | 데이터 개편 | 프론트엔드 |
|---------|------|--------|------------|-----------|
| 착수전 | C01 | 12개 | ✅ 완료 | ✅ 완료 |
| 착수 | C02 | 17개 | ✅ 완료 | ✅ 완료 |
| 분석설계 | C03 | 11개 | ✅ 완료 | ✅ 완료 |
| 개발중 | C04 | 8개 | ✅ 완료 | ✅ 완료 |
| 오픈전 | C05 | 17개 | ✅ 완료 | ✅ 완료 |
| 오픈후 | C06 | 5개 | ✅ 완료 | ✅ 완료 |
| 상시 | C07 | 5개 | ✅ 완료 | ✅ 완료 |

---

## 미구현 / 추후 작업 목록

- [ ] C01_10 "개발규모 산정" actions 버튼 기능 연결
- [ ] C01_12 investment_review_checklist 프론트엔드 렌더링
- [x] C03~C07 체크리스트 데이터 전면 개편 (2026-03-31 완료)
- [x] PM 활동비 실적 관리 메뉴 구현 (2026-03-31 완료)
- [ ] GitHub push (외부망/SSH 환경 필요)

---

## Orchestrator v4 — 작업 진행 방식

모든 기능 변경은 4개의 Gate를 순서대로 거친다. 각 Gate에서 사용자 승인 후 다음으로 진행.

### Gate 1: 변경 명세 + 인수조건
변경 요청을 받으면:
1. **Q&A**: 불명확한 점 먼저 질문 (최대 3개)
2. **변경 명세서** 작성:
   - What: 무엇을 바꾸는가
   - Why: 왜 바꾸는가
   - Scope: 영향 범위 (파일 목록)
3. **인수조건(AC)** 목록 작성
4. 사용자 승인 대기 → "승인" 받으면 Gate 2로

### Gate 2: 설계
- 변경 방식 설계 (컴포넌트 구조, 데이터 흐름, API 변경 등)
- PM/BE/FE/QA 관점에서 검토
- 사용자 승인 대기 → "승인" 받으면 Gate 3으로

### Gate 3: 코드 작성
- 실제 코드 변경 적용
- 변경된 파일 목록과 주요 변경점 요약
- 사용자 승인 대기 → "승인" 받으면 Gate 4로

### Gate 4: QA
- 인수조건 체크리스트 검증
- 브라우저 수동 확인 항목 안내
- 완료 시 "마감" 트리거 안내

---

## 마감 트리거

사용자가 **"마감"** 이라고 하면 다음을 자동 수행:

### 1. 개발일지 파일 생성 (git에 포함)
- 저장 경로: `개발일지/YYYY-MM-DD.md`
- 형식:
```
## 개발일지 — YYYY-MM-DD

### 작업 내용
- [변경한 것들 요약]

### 변경 파일
- backend/...
- frontend/src/...

### 인수조건 달성 여부
- [AC 목록과 달성 여부]

### 다음 작업 예정
- [미완료 항목]

### 오늘의 배운점
개발을 막 시작한 PM 눈높이에서 오늘 작업 중 등장한 개념을 쉽게 설명.
- **[개념 이름]**: [한 줄 설명] + [왜 오늘 이게 필요했는지]
```

### 2. ERD 업데이트 (`docs/ERD.md`)
DB 스키마가 바뀌었으면 (`db_models.py` 변경 여부 확인):
- `docs/ERD.md` 상단 **버전 이력** 테이블에 행 추가 (버전 올리기, 날짜, 변경 내용)
- ERD 다이어그램에서 추가/수정/삭제된 테이블·컬럼 반영
- 변경 없으면 이 단계 생략

### 3. 개발일지 스타일 안내
개발일지는 **백엔드를 막 배우기 시작한 PM 입장**에서 작성한다:
- 프론트엔드 변경분 / 백엔드 변경분 분리해서 기술
- 시도한 것들 — 실패한 것, 성공한 것 모두 기록 (삽질 기록 필수)
- 오류 발생 → 원인 → 해결 과정을 초심자도 이해할 수 있게 쉽게 설명
- AI agent가 한 일을 이해 못하고 끌려가지 않도록, 핵심 개념과 이유를 반드시 설명

### 4. git add + commit + push (자동 실행)
개발일지 + ERD 파일 포함하여 커밋 후 사내 GitLab으로 push:
```cmd
cd /d "C:\Users\7278946\ict-pm-portal"
git add [변경 파일들] 개발일지/YYYY-MM-DD.md docs/ERD.md
git commit -m "feat: [작업 내용 요약]"
git push company main
```

> push 대상: `company` (사내 GitLab, `gitlab.hmc.co.kr`) — 사내망에서 사용 가능
> GitHub(`origin`)은 사내망 HTTPS 차단됨

---

## 주요 주의사항

- **빌드**: `react-scripts build` 사용. `npx vite build` 사용 금지 (이 프로젝트는 vite 아님)
- **포트**: 백엔드 8003, 프론트엔드 3000 고정
- **답변 저장 구조**: 체크리스트 답변은 `{ main: 'yes'|'no', conditional: { fieldId: value } }` 형태
- **sub_questions 키 규칙**: `conditional` 딕셔너리에 `sq_id` 또는 `parent_sq_id_child_id` 형태로 저장
