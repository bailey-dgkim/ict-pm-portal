# ICT PM Portal — 신규 팀원 온보딩 가이드

> 작성일: 2026-04-04 | 대상: 신규 합류 백엔드/프론트엔드 개발자

---

## 1. 프로젝트 개요

ICT PM Portal은 현대자동차 ICT 사업부 PM 업무를 통합 관리하는 내부 웹 애플리케이션입니다.
협력사 인원의 입·퇴소 마일스톤 추적, 프로젝트 단계별 체크리스트(75개 항목), AI 위험도 분석, 활동비 관리 기능을 하나의 포털에서 제공합니다.
Power Automate(이메일 자동 감지)·Claude API(AI 파싱)·SMTP/Outlook(메일 발송)과 연동되어 반복 PM 업무를 자동화합니다.

---

## 2. 디렉토리 구조와 각 폴더 역할

```
ict-pm-portal/
├── frontend/                   # React 18 SPA (react-scripts, port 3000)
│   └── src/
│       ├── api/                # Axios HTTP 클라이언트 모듈 (백엔드 API 호출)
│       ├── pages/              # 라우트별 페이지 컴포넌트 (8개)
│       └── components/         # 재사용 UI 컴포넌트 (26개)
│           ├── ProcessManagement/   # 체크리스트 UI (아코디언, 탭, 진행률)
│           ├── PersonnelManagement/ # 인원 관리 UI (마일스톤 스텝 폼)
│           └── Dashboard/          # 대시보드 차트 및 카드
│
├── backend/                    # Python FastAPI 서버 (port 8012)
│   ├── main.py                 # 진입점: FastAPI 앱 + 23개 라우트 정의
│   ├── db_models.py            # SQLAlchemy ORM 모델 (10개 테이블)
│   ├── db_crud.py              # DB CRUD 함수 모음 (663줄)
│   ├── models.py               # Pydantic 요청/응답 DTO
│   ├── checklist_data.py       # 체크리스트 75개 항목 데이터 정의
│   ├── database.py             # SQLAlchemy 세션 + 엔진 설정
│   ├── activity_expense_handler.py  # 활동비 Excel 생성 + 이메일 발송
│   ├── ai_triage_handler.py    # AI 트리아지 처리
│   ├── utils/                  # 단일 책임 유틸리티 (파싱, 계산, 상태 전이)
│   │   ├── ai_triage_engine.py # 위험도 규칙 엔진 (High/Medium/Low 판정)
│   │   ├── checklist_utils.py  # 진행률 계산, 필수항목 검증
│   │   ├── milestone_utils.py  # 마일스톤 상태 전이 로직
│   │   ├── email_parser.py     # 이메일 정규식 파싱
│   │   └── pending_emails.py   # Power Automate 이메일 수신 큐
│   ├── data/                   # JSON 보조 저장소 (백업 + 활동비)
│   └── tests/                  # pytest 단위 테스트
│
├── docs/                       # 설계 문서
│   ├── ERD.md                  # DB 테이블 관계도 (Mermaid)
│   ├── ARCHITECTURE_REVIEW.md  # 아키텍처 진단 및 개선 권고
│   └── FILE_STRUCTURE.md       # 파일 구조 설명
├── 개발일지/                   # 날짜별 작업 이력 (yyyy-mm-dd.md)
├── docker-compose.yml          # PostgreSQL 16 컨테이너 설정
└── CLAUDE.md                   # AI 페어프로그래밍 지침서 (세션 체크리스트)
```

---

## 3. 핵심 파일 5개와 역할

| 우선순위 | 파일 | 역할 |
|---------|------|------|
| 1 | `backend/main.py` | FastAPI 앱 진입점 — 23개 API 엔드포인트 라우팅과 요청 처리 흐름 정의 |
| 2 | `backend/db_crud.py` | 모든 DB 읽기/쓰기 연산 집합 — 프로젝트·인원·체크리스트·트리아지 저장 로직 |
| 3 | `backend/checklist_data.py` | 체크리스트 75개 항목 정의 — 카테고리, 질문, 조건부 필드, 중첩 질문 메타데이터 |
| 4 | `frontend/src/App.jsx` | React 앱 진입점 — React Router 라우트 선언 + 전역 Context + 이메일 알림 폴링 |
| 5 | `frontend/src/components/ProcessManagement/ChecklistMain.jsx` | 체크리스트 핵심 컨테이너 — 800ms 디바운스 자동저장·임시저장·답변 상태 관리 |

---

## 4. 주요 코드 흐름

### 4-1. 앱 시작 흐름

**프론트엔드 (브라우저)**
```
frontend/src/index.jsx          ← React DOM.render() 진입점
  └─ App.jsx                    ← BrowserRouter + PortalContext.Provider 마운트
       ├─ TopNavigation.jsx     ← 상단 네비게이션 렌더
       ├─ Sidebar.jsx           ← 사이드바 렌더
       └─ <Routes>              ← URL 경로에 따라 페이지 컴포넌트 결정
            ├─ /               → DashboardPage.jsx
            ├─ /process        → ProcessManagementPage.jsx
            ├─ /personnel      → PersonnelManagementPage.jsx
            ├─ /ai-triage      → AiTriagePage.jsx
            └─ /activity-expense → ActivityExpensePage.jsx
```

**백엔드 (서버)**
```
uvicorn main:app --port 8012    ← 서버 시작 명령
  └─ main.py                    ← FastAPI() 인스턴스 생성
       ├─ database.py           ← SQLAlchemy 엔진 + 세션 팩토리 초기화
       ├─ db_models.py          ← ORM 테이블 스키마 로드
       └─ @app.on_event("startup")  ← DB 테이블 자동 생성 (없을 경우)
```

### 4-2. 체크리스트 저장 흐름 (핵심 기능)

```
사용자가 항목 답변 변경
  └─ ChecklistItem.jsx — onChange 이벤트
       └─ ChecklistMain.jsx — handleAnswerChange()
            ├─ answers 상태 업데이트 (useState)
            ├─ saveQueueRef에 변경사항 누적
            └─ 800ms 디바운스 타이머 설정
                 └─ flushSaveQueue() 실행
                      └─ checklistApi.saveAnswers(projectId, queue)  [axios PUT]
                           └─ PUT /api/projects/{id}/checklist/answers  [FastAPI]
                                └─ db_crud.save_checklist_answers()
                                     └─ PostgreSQL checklist_answers 테이블 upsert
```

### 4-3. 신규 인원 등록 흐름 (M1 이메일 자동화)

```
협력사가 PM에게 이메일 발송
  └─ Power Automate 플로우 감지
       └─ POST /api/m1/incoming-email  [FastAPI]
            └─ pending_emails.json에 임시 저장
                 └─ 프론트엔드 30초 폴링 (App.jsx useEffect)
                      └─ 이메일 감지 → 상단 알림 팝업
                           └─ "저장" 클릭 → POST /api/m1/confirm-email/{id}
                                └─ Claude API로 이름·회사 자동 파싱
                                     └─ db_crud.create_person_from_email()
                                          └─ persons 테이블 + M1 milestone 생성
```

### 4-4. AI 트리아지 흐름

```
AiTriageWizardPage — 12개 질문 답변 입력
  └─ 제출 버튼 → POST /api/ai-triage/{id}/submit  [FastAPI]
       └─ ai_triage_engine.calc_risk_level(answers)
            ├─ 규칙 평가: Q6(자동실행) AND Q7-Q10(영향범위)
            └─ risk_level = High | Medium | Low
                 └─ ai_triage_results 테이블 저장
                      └─ AiTriageResultPage — 결과 시각화
```

---

## 5. 개발 시작하기

### 사전 요구사항

- Python 3.11+
- Node.js 18+
- Docker Desktop
- Git (사내 GitLab SSH 키 등록 필요)

### 설치 및 실행

```bash
# 1. 저장소 클론
git clone git@gitlab.hmc.co.kr:7278946/ict-pm-portal_dg.git
cd ict-pm-portal

# 2. PostgreSQL 시작 (Docker)
docker-compose up -d

# 3. 백엔드 설정
cd backend
python -m venv venv
source venv/Scripts/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# 환경변수 설정
cp .env.example .env
# .env 파일을 열어 DATABASE_URL, SMTP, ANTHROPIC_AUTH_TOKEN 입력

# 백엔드 서버 시작 (터미널 1)
python -m uvicorn main:app --reload --port 8012

# 4. 프론트엔드 설정 (터미널 2)
cd ../frontend
npm install
npm start   # http://localhost:3000 자동 열림
```

### 환경변수 (.env) 핵심 항목

```env
# DB 연결 (Docker PostgreSQL)
DATABASE_URL=postgresql://pm_user:pm_password123@localhost:5432/ict_pm_portal

# 이메일 발송 (Gmail SMTP)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Claude API (이메일 파싱 + AI 요약)
ANTHROPIC_AUTH_TOKEN=sk-ant-...
```

### API 테스트

백엔드 서버 실행 후 Swagger UI에서 전체 API 확인 가능:
- http://localhost:8012/docs

### 테스트 실행

```bash
cd backend
pytest tests/ -v
```

---

## 6. DB 테이블 구조 요약

| 테이블 | 설명 |
|--------|------|
| `projects` | 프로젝트 기본정보 (PK: PRJ-XXXX) |
| `checklist_answers` | 프로젝트별 체크리스트 답변 (project_id + item_id Unique) |
| `persons` | 협력사 인원 (PK: CPM-XXXX, status: active/offboarding/departed) |
| `milestones` | 인원별 마일스톤 (M1 HKIM / M2 출입증 / M3 SRMS) |
| `milestone_steps` | 마일스톤 단계별 완료 데이터 (JSONB) |
| `ai_triage` | AI 트리아지 케이스 (PK: TRG-XXXX, status: draft/submitted) |
| `ai_triage_results` | 트리아지 분석 결과 (위험도 + 권장 패턴) |

상세 ERD: `docs/ERD.md`

---

## 7. 자주 쓰는 명령어

```bash
# 백엔드 재시작 (코드 변경 시 --reload가 자동 반영)
python -m uvicorn main:app --reload --port 8012

# DB 마이그레이션 (JSON → PostgreSQL)
python migrate_json_to_db.py

# Docker PostgreSQL 확인
docker ps
docker logs ict-pm-portal-db

# Git push (사내 GitLab)
git push company main

# Git push (GitHub 미러)
git push origin main
```

---

## 8. 참고 문서

| 문서 | 위치 | 내용 |
|------|------|------|
| 아키텍처 진단 | `docs/ARCHITECTURE_REVIEW.md` | 현재 구조 문제점 + 개선 방향 |
| DB 설계 | `docs/ERD.md` | 테이블 관계도 (Mermaid) |
| 파일 구조 | `docs/FILE_STRUCTURE.md` | 전체 파일 역할 설명 |
| 개발일지 | `개발일지/yyyy-mm-dd.md` | 날짜별 작업 이력 |
| Claude 지침 | `CLAUDE.md` | AI 페어프로그래밍 세션 체크리스트 |
