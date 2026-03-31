# ICT PM Portal — 파일 구조 설명서

> **대상 독자**: 백엔드를 막 배우기 시작한 PM
> "이 파일이 뭐하는 건지 모르겠다", "어디를 고쳐야 할지 모르겠다" 싶을 때 이 문서를 펼치세요.

---

## 전체 구조 한눈에 보기

```
ict-pm-portal/
│
├── backend/          ← 서버 (Python · FastAPI)
│   ├── main.py           핵심! API 엔드포인트 모음
│   ├── db_models.py      DB 테이블 설계도
│   ├── db_crud.py        DB 읽기/쓰기 함수 모음
│   ├── models.py         요청/응답 데이터 형태 정의
│   ├── database.py       DB 연결 설정
│   ├── checklist_data.py 체크리스트 질문 데이터
│   ├── activity_expense_handler.py  활동비 Excel 생성
│   ├── data_handler.py   (구버전 JSON 핸들러, 거의 안 씀)
│   ├── utils/            보조 기능 모음 폴더
│   ├── data/             JSON 파일 저장소
│   ├── tests/            자동 테스트
│   ├── .env              환경변수 (비밀번호 등, git에 올리면 안 됨!)
│   └── requirements.txt  설치해야 할 파이썬 라이브러리 목록
│
├── frontend/         ← 화면 (React · JavaScript)
│   ├── src/
│   │   ├── App.jsx           앱 전체 틀 + 라우팅
│   │   ├── index.jsx         앱 시작점 (건드릴 일 없음)
│   │   ├── index.css         전체 공통 스타일
│   │   ├── pages/            각 메뉴 페이지
│   │   ├── components/       페이지 안에 들어가는 부품들
│   │   └── api/              백엔드 호출 함수 모음
│   └── package.json          설치해야 할 JS 라이브러리 목록 + 프록시 설정
│
├── docs/             ← 문서 (ERD, 파일 구조 설명 등)
├── 개발일지/          ← 날짜별 개발 기록
├── docker-compose.yml   PostgreSQL DB 컨테이너 설정
└── CLAUDE.md            AI 작업 지침서
```

---

## 백엔드 (backend/) 파일 상세 설명

### main.py — 모든 API의 관문

> **한 줄 요약**: 프론트엔드가 "데이터 줘!" 라고 요청하면 받아서 처리하는 곳

이 파일 하나에 모든 **API 엔드포인트**가 들어있습니다.

```python
@app.get("/api/projects")          # GET 요청 → 프로젝트 목록 반환
@app.post("/api/persons/init")     # POST 요청 → 새 인원 등록
@app.put("/api/persons/{id}/...")  # PUT 요청 → 특정 인원 정보 수정
@app.delete("/api/m1/pending-emails/{id}")  # DELETE 요청 → 이메일 삭제
```

**언제 이 파일을 건드리나요?**
- 새로운 API 주소(엔드포인트)를 추가할 때
- 기존 API의 응답 형태를 바꿀 때
- 어떤 요청을 받으면 어떤 함수를 실행할지 바꿀 때

**주의**: main.py는 실제 DB 작업은 `db_crud.py`에 맡깁니다.
main.py는 "교통 정리"만 하고, 실제 일은 다른 파일이 합니다.

---

### db_models.py — DB 테이블 설계도

> **한 줄 요약**: PostgreSQL에 어떤 테이블이, 어떤 컬럼으로 만들어질지 파이썬 코드로 정의한 파일

```python
class Person(Base):
    __tablename__ = "persons"
    id      = Column(String(20), primary_key=True)  # CPM-XXXX
    name    = Column(Text)
    company = Column(Text)
    ...
```

이 클래스 하나 = DB 테이블 하나입니다.

**언제 이 파일을 건드리나요?**
- DB에 새로운 테이블을 추가할 때
- 기존 테이블에 컬럼을 추가할 때

**주의!** 이 파일을 바꾼다고 DB가 자동으로 바뀌지 않습니다.
DB를 실제로 바꾸려면 `migrate_persons.py` 같은 마이그레이션 스크립트를 따로 실행해야 합니다.
(파이썬 코드는 "설계도"이고, 실제 DB는 별도로 수정해야 합니다)

---

### db_crud.py — DB 읽기/쓰기 함수 모음

> **한 줄 요약**: "DB에서 인원 정보 가져와줘", "DB에 새 프로젝트 저장해줘" 같은 실제 DB 작업을 하는 함수들

CRUD = **C**reate(생성) **R**ead(조회) **U**pdate(수정) **D**elete(삭제)

```python
def create_person(data):   # 인원 새로 만들기
def load_person(id):       # 인원 한 명 조회
def update_person(id, ...) # 인원 정보 수정
def load_all_persons():    # 인원 전체 목록
```

**언제 이 파일을 건드리나요?**
- 새로운 DB 조회/저장 로직이 필요할 때
- 응답 데이터 구조를 바꿀 때 (`_person_to_dict` 함수 등)
- 이메일에서 인원 정보를 파싱하는 로직을 바꿀 때 (`create_person_from_email`)

**꿀팁**: main.py에서 `from db_crud import ...` 줄을 보면 어떤 함수를 쓰는지 한눈에 볼 수 있습니다.

---

### models.py — 요청/응답 데이터 형태 정의

> **한 줄 요약**: 프론트엔드가 백엔드에 보내는 데이터의 "양식지"를 정의하는 파일

```python
class InitPersonRequest(BaseModel):
    company: str        # 필수
    name: str           # 필수
    project_name: str = ""  # 선택 (기본값 빈칸)
```

Pydantic이라는 라이브러리를 씁니다. 이걸 쓰면:
- 프론트가 `company`를 안 보내면 자동으로 에러 반환
- 잘못된 타입(숫자를 문자열로 등)이 오면 자동으로 에러 반환

**언제 이 파일을 건드리나요?**
- 새 API에서 받을 데이터 형식을 정의할 때
- 기존 요청에 새 필드를 추가할 때

---

### database.py — DB 연결 설정

> **한 줄 요약**: PostgreSQL에 접속하는 방법을 설정하는 파일. 한 번 만들면 거의 안 건드림.

```python
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
```

`DATABASE_URL`은 `.env` 파일에서 읽어옵니다.
(`postgresql://pm_user:pm_password123@localhost:5432/ict_pm_portal`)

**언제 이 파일을 건드리나요?**
- DB 서버 주소나 접속 설정이 바뀔 때 (거의 없음)
- Connection pool 설정을 바꿀 때

---

### checklist_data.py — 체크리스트 질문 데이터

> **한 줄 요약**: "착수전/착수/분석설계..." 7개 카테고리, 75개 체크리스트 질문이 모두 이 파일에 들어있음

```python
CHECKLIST_ITEMS = [
    {
        "id": "C01_01",
        "category": "착수전",
        "question": "개인정보를 처리하는 시스템인가요?",
        "type": "yes_no",
        ...
    },
    ...
]
```

**언제 이 파일을 건드리나요?**
- 체크리스트 질문을 추가/수정/삭제할 때
- 선택지나 설명을 바꿀 때
- 새 카테고리를 추가할 때

---

### activity_expense_handler.py — 활동비 Excel 생성기

> **한 줄 요약**: 활동비 실적을 받아서 `.xlsx` 파일로 만들어주는 함수들

```python
def generate_expense_excel(meta, items):  # Excel 파일 생성
def get_monthly_summary(year_month):      # 이번 달 사용 현황 집계
def append_expense_items(project, items)  # JSON 파일에 실적 저장
```

**언제 이 파일을 건드리나요?**
- Excel 서식(셀 위치, 폰트 등)을 바꿀 때
- 예산 한도(12만원)를 바꿀 때
- 활동비 저장 방식을 바꿀 때

---

### utils/ 폴더 — 보조 기능 모음

| 파일 | 역할 | 언제 건드리나 |
|------|------|--------------|
| `email_parser.py` | 이메일 본문에서 이름·회사·날짜 등 텍스트 추출 (정규식) | 이메일 파싱 패턴 추가·수정 시 |
| `milestone_utils.py` | 마일스톤 단계 자동 진행 로직 | M1→M2→M3 진행 조건이 바뀔 때 |
| `checklist_utils.py` | 체크리스트 진행률 계산 | 진행률 계산 방식이 바뀔 때 |
| `pending_emails.py` | 이메일 임시 보관 (pending_emails.json 읽기/쓰기) | 이메일 승인 흐름이 바뀔 때 |
| `ai_triage_engine.py` | AI 위험도 분류 판단 로직 | AI Triage 판단 규칙이 바뀔 때 |

---

### data/ 폴더 — JSON 파일 저장소

> **한 줄 요약**: DB에 넣기 애매하거나 간단한 데이터는 여기 JSON 파일로 저장

| 파일/폴더 | 내용 | 비고 |
|-----------|------|------|
| `pending_emails.json` | 승인 대기 중인 이메일 목록 | Power Automate → 사용자 승인 전 임시 보관 |
| `activity_expenses.json` | 제출된 활동비 실적 전체 이력 | 월별 예산 계산에 사용 |
| `persons/` | ~~(구버전) 인원 JSON 파일~~ | 현재는 PostgreSQL 사용, 이 폴더는 구데이터 |
| `projects/` | ~~(구버전) 프로젝트 JSON 파일~~ | 현재는 PostgreSQL 사용 |
| `ai_triage/` | AI Triage 초안/결과 JSON | (현재 구조 확인 필요) |

---

### .env — 환경변수 파일 (절대 git에 올리면 안 됨!)

> **한 줄 요약**: 비밀번호·API 키처럼 코드에 직접 쓰면 안 되는 값들을 모아두는 파일

```
DATABASE_URL=postgresql://pm_user:pm_password123@localhost:5432/ict_pm_portal
CLAUDE_API_KEY=sk-ant-xxxx   ← AI 요약 기능 활성화
SMTP_HOST=smtp.gmail.com     ← 이메일 발송 설정
```

**주의!** `.gitignore`에 등록되어 있어서 git에 올라가지 않습니다.
새 컴퓨터에서 개발하려면 `.env.example`을 복사해서 `.env`를 만들어야 합니다.

**언제 이 파일을 건드리나요?**
- DB 비밀번호가 바뀔 때
- Claude API Key를 등록할 때
- 이메일 서버 설정을 바꿀 때

---

### requirements.txt — 파이썬 라이브러리 목록

> **한 줄 요약**: 이 프로젝트에 필요한 파이썬 패키지를 나열한 파일. `pip install -r requirements.txt`로 한 번에 설치

```
fastapi
uvicorn
sqlalchemy
psycopg2-binary   ← PostgreSQL 연결 드라이버
python-dotenv     ← .env 파일 읽기
openpyxl          ← Excel 파일 생성
anthropic         ← Claude AI API
```

**언제 이 파일을 건드리나요?**
- 새로운 파이썬 라이브러리를 설치해서 쓸 때 → 여기에도 추가해야 다른 환경에서도 설치됨

---

### migrate_persons.py — DB 컬럼 추가 스크립트

> **한 줄 요약**: 이미 만들어진 DB 테이블에 컬럼을 추가하는 일회성 스크립트

```bash
python migrate_persons.py  # 한 번만 실행하면 됨
```

`IF NOT EXISTS`를 써서 여러 번 실행해도 안전합니다.

**언제 이 파일을 건드리나요?**
- 컬럼을 또 추가해야 할 때 → 새 `ALTER TABLE` 문을 추가하고 다시 실행

---

## 프론트엔드 (frontend/src/) 파일 상세 설명

### App.jsx — 앱의 뼈대

> **한 줄 요약**: URL 주소에 따라 어떤 페이지를 보여줄지 정하는 파일. 앱 전체를 감싸는 최상위 컴포넌트

```jsx
<Routes>
  <Route path="/"           element={<DashboardPage />} />
  <Route path="/personnel"  element={<PersonnelManagementPage />} />
  <Route path="/process"    element={<ProcessManagementPage />} />
  ...
</Routes>
```

또한 이메일 감지 알림 배너(30초 폴링)도 여기에 있습니다.

**언제 이 파일을 건드리나요?**
- 새 메뉴/페이지를 추가할 때 → Route 추가
- 전체 앱에 영향을 주는 기능(알림, 인증 등)을 추가할 때

---

### pages/ 폴더 — 각 메뉴 페이지

> **한 줄 요약**: 사이드바에서 메뉴를 클릭했을 때 보이는 화면. 각 메뉴당 파일 하나

| 파일 | 보이는 메뉴 | 하는 일 |
|------|-----------|---------|
| `DashboardPage.jsx` | 대시보드 | 프로젝트 현황, 리스크, 통계 |
| `ProcessManagementPage.jsx` | 업무 프로세스 | 프로젝트 선택 + 체크리스트 |
| `PersonnelManagementPage.jsx` | 인원 관리 | 탭(인원현황/신규등록) 관리 |
| `EnvironmentManagementPage.jsx` | 환경 관리 | 개발환경 관련 |
| `AiTriagePage.jsx` | AI Triage | AI 위험도 분류 목록 |
| `AiTriageWizardPage.jsx` | AI Triage 작성 | 질문-답변 마법사 |
| `AiTriageResultPage.jsx` | AI Triage 결과 | Claude 분석 결과 표시 |
| `ActivityExpensePage.jsx` | PM 활동비 | 사용현황 + 실적입력 탭 |

**언제 이 파일을 건드리나요?**
- 해당 페이지의 전체 레이아웃을 바꿀 때
- 새 탭이나 섹션을 추가할 때

---

### components/ 폴더 — 페이지 안에 들어가는 부품들

페이지가 너무 복잡해지면 기능별로 쪼개서 여기에 둡니다.

#### components/PersonnelManagement/ — 인원 관리 부품들

| 파일 | 역할 | 언제 건드리나 |
|------|------|--------------|
| `PersonnelList.jsx` | 인원 현황 테이블 (상태 필터, 퇴소 모달) | 인원 목록 UI 바꿀 때 |
| `PersonAddFlow.jsx` | 신규 인원 등록 흐름 (초기폼 → 마일스톤) | 등록 첫 화면 바꿀 때 |
| `MilestoneContent.jsx` | M1/M2/M3 각 단계 내용 | 각 단계 폼/버튼 바꿀 때 |
| `MilestoneNavigation.jsx` | 마일스톤 탭 네비게이션 | 단계 탭 UI 바꿀 때 |
| `ProgressBar.jsx` | 전체 진행률 바 | 진행률 표시 방식 바꿀 때 |
| `AutoParsingDisplay.jsx` | 이메일 자동 파싱 결과 표시 | 파싱 결과 UI 바꿀 때 |
| `EmailUploadSection.jsx` | 이메일 파일 업로드 영역 | 업로드 UI 바꿀 때 |

#### components/ProcessManagement/ — 체크리스트 부품들

| 파일 | 역할 | 언제 건드리나 |
|------|------|--------------|
| `ChecklistMain.jsx` | 체크리스트 전체 컨테이너 (아코디언) | 전체 레이아웃 바꿀 때 |
| `ChecklistItem.jsx` | 항목 하나 (예/아니오 + 색상) | 항목 표시 방식 바꿀 때 |
| `ChecklistProgress.jsx` | 카테고리별 진행률 | 진행률 UI 바꿀 때 |
| `ChecklistTabs.jsx` | C01~C07 탭 | 탭 표시 방식 바꿀 때 |
| `ConditionalField.jsx` | 조건부 입력 필드 | 조건부 필드 추가/수정 시 |
| `SubQuestionsRenderer.jsx` | 중첩 세부 질문 렌더링 | 세부 질문 구조 바꿀 때 |
| `ProjectSelector.jsx` | 프로젝트 선택 드롭다운 | 프로젝트 선택 UI 바꿀 때 |

#### components/Dashboard/ — 대시보드 부품들

| 파일 | 역할 |
|------|------|
| `ProjectCard.jsx` | 프로젝트 요약 카드 |
| `MilestoneChart.jsx` | 마일스톤 진행 차트 |
| `RiskPanel.jsx` | 리스크 목록 패널 |

#### components/ 공통

| 파일 | 역할 | 언제 건드리나 |
|------|------|--------------|
| `Sidebar.jsx` | 왼쪽 사이드바 메뉴 | 메뉴 항목 추가/삭제 시 |
| `TopNavigation.jsx` | 상단 탑바 | 탑바 UI/기능 바꿀 때 |

---

### api/ 폴더 — 백엔드 호출 함수 모음

> **한 줄 요약**: 프론트엔드가 백엔드 API를 호출하는 코드를 한 곳에 모아둔 파일들. 여기서만 axios를 써서 HTTP 요청을 보냄

```javascript
// personnelApi.js 예시
export const personApi = {
  getAll: () => axios.get('/api/persons'),           // 전체 인원 조회
  getById: (id) => axios.get(`/api/persons/${id}`),  // 특정 인원 조회
}
```

| 파일 | 담당 영역 |
|------|---------|
| `personnelApi.js` | 인원, 마일스톤, 이메일 감지 관련 API |
| `projectApi.js` | 프로젝트, 리스크 관련 API |
| `checklistApi.js` | 체크리스트 답변 저장/조회 API |
| `aiTriageApi.js` | AI Triage 관련 API |
| `activityExpenseApi.js` | 활동비 사용현황, 실적 제출 API |

**언제 이 파일을 건드리나요?**
- 새 API 엔드포인트가 백엔드에 추가됐을 때 → 여기에도 함수 추가
- API 주소(URL)가 바뀔 때

**꿀팁**: 프론트엔드 컴포넌트 안에서 직접 `axios.get('/api/...')`를 쓰지 말고,
반드시 이 api/ 폴더의 함수를 import해서 사용하세요.
나중에 URL이 바뀌면 이 파일 하나만 고치면 됩니다.

---

### index.css — 전체 공통 스타일

> **한 줄 요약**: 버튼, 뱃지, 폼 등 여러 곳에서 공통으로 쓰는 CSS 클래스 정의

```css
.badge-green { background: #1A7F37; color: white; ... }
.form-input  { border: 1px solid #D0D7DE; padding: 8px; ... }
.btn-primary { background: #1F4E78; ... }
```

**언제 이 파일을 건드리나요?**
- 전체 앱의 색상이나 폰트를 바꿀 때
- 새로운 공통 클래스를 추가할 때

---

### package.json — JS 라이브러리 목록 + 프록시 설정

> **한 줄 요약**: Node.js 프로젝트 설정 파일. 가장 중요한 줄은 `"proxy"` 설정

```json
{
  "proxy": "http://localhost:8012"  ← 이게 백엔드 포트!
}
```

프론트엔드에서 `/api/...`로 요청하면 이 proxy 주소로 전달됩니다.
백엔드 포트가 바뀌면 이 줄만 바꾸면 됩니다. (npm start 재시작 필요)

---

## 설정/환경 파일

| 파일 | 역할 |
|------|------|
| `docker-compose.yml` | PostgreSQL 컨테이너 실행 설정. `docker compose up -d`로 DB 시작 |
| `.gitignore` | git에 올리지 않을 파일 목록 (`.env`, `node_modules`, `venv` 등) |
| `CLAUDE.md` | AI(Claude Code)에게 주는 작업 지침서. 사람이 읽어도 유용 |

---

## "이걸 수정하고 싶은데 어디를 건드려야 하나?" 빠른 찾기

| 하고 싶은 것 | 건드릴 파일 |
|-------------|-----------|
| 새 메뉴(페이지) 추가 | `App.jsx` + `pages/새페이지.jsx` + `Sidebar.jsx` |
| 새 API 엔드포인트 추가 | `backend/main.py` + `backend/models.py` + `frontend/src/api/해당Api.js` |
| DB에 새 컬럼 추가 | `backend/db_models.py` + `migrate_persons.py` (실행 필요) + `backend/db_crud.py` |
| 체크리스트 질문 수정 | `backend/checklist_data.py` |
| 인원 목록 화면 수정 | `frontend/src/components/PersonnelManagement/PersonnelList.jsx` |
| 마일스톤 단계 폼 수정 | `frontend/src/components/PersonnelManagement/MilestoneContent.jsx` |
| 활동비 Excel 서식 수정 | `backend/activity_expense_handler.py` |
| 이메일 파싱 패턴 수정 | `backend/utils/email_parser.py` |
| 전체 색상/스타일 수정 | `frontend/src/index.css` |
| DB 접속 정보 수정 | `backend/.env` |
| 백엔드 포트 수정 | `frontend/package.json` (proxy 줄) + npm start 재시작 |

---

## 서버 실행 방법

### DB 시작 (한 번만, Docker 꺼져있을 때)
```bash
cd C:\Users\7278946\ict-pm-portal
docker compose up -d
```

### 백엔드 시작
```bash
cd C:\Users\7278946\ict-pm-portal\backend
python -m uvicorn main:app --reload --port 8012
```
- `--reload`: 코드 수정 시 자동 재시작 (개발할 때만)
- `--port 8012`: 포트 번호 (package.json proxy와 맞춰야 함)

### 프론트엔드 시작
```bash
cd C:\Users\7278946\ict-pm-portal\frontend
npm start
```
- 브라우저에서 `http://localhost:3000` 으로 접속

### API 확인
- Swagger UI: `http://localhost:8012/docs` → 모든 API 목록 + 직접 테스트 가능
- 브라우저에서 바로 확인: `http://localhost:8012/api/persons`

---

*이 파일은 `docs/FILE_STRUCTURE.md`에 저장됩니다. 파일 구조가 크게 바뀌면 업데이트해주세요.*
