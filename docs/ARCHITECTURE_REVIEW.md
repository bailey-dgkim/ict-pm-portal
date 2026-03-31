# 코드 아키텍처 점검 리포트

> **작성일**: 2026-03-31
> **점검 대상**: `backend/` 전체 (main.py, db_crud.py, db_models.py, models.py, utils/, activity_expense_handler.py)
> **목적**: 현재 구조가 최적화되어 있는지 진단 (수정 아님, 진단만)

---

## 1. 먼저 알아야 할 것 — Java vs FastAPI 아키텍처 비교

Java Spring에서 배운 패턴과 이 프로젝트의 파일이 어떻게 대응되는지 먼저 봅시다.

### Java Spring MVC 패턴

```
[클라이언트 요청]
      ↓
@RestController   ← 요청을 받고, 응답을 돌려주는 창구
      ↓
@Service          ← 비즈니스 로직 (규칙, 계산, 판단)
      ↓
@Repository / DAO ← DB에서 읽고 쓰는 것만 담당
      ↓
@Entity           ← DB 테이블 구조 정의
```

각 계층이 **딱 하나의 역할**만 맡는 것이 핵심입니다.

### FastAPI로 구현한다면 이렇게 매핑됩니다

| Java | FastAPI | 이 프로젝트의 실제 파일 |
|------|---------|----------------------|
| `@RestController` | `@app.get/post/put/delete` (라우터) | `main.py` |
| `@Service` | 별도 서비스 파일 | **❌ 없음** |
| `@Repository` / DAO | DB 조회/저장 함수 | `db_crud.py` (일부) |
| `@Entity` | SQLAlchemy 모델 클래스 | `db_models.py` ✅ |
| `@RequestBody` DTO | Pydantic 모델 | `models.py` ✅ |

---

## 2. 결론 먼저: 전체 평가

| 항목 | 평가 | 설명 |
|------|------|------|
| FastAPI 선택 자체 | ✅ 적절 | 이 규모의 프로젝트에 FastAPI는 좋은 선택 |
| DB 모델 설계 (`db_models.py`) | ✅ 양호 | Entity 역할 잘 분리됨 |
| 요청/응답 모델 (`models.py`) | ✅ 양호 | DTO 역할 잘 분리됨 |
| 컨트롤러 (`main.py`) | ⚠️ 문제 있음 | 비즈니스 로직이 섞여있음 (Fat Controller) |
| DB 계층 (`db_crud.py`) | ⚠️ 문제 있음 | DAO인데 비즈니스 로직도 들어있음 |
| Service 계층 | ❌ 없음 | 가장 큰 구조적 문제 |
| 유틸리티 (`utils/`) | ✅ 양호 | 역할별로 잘 분리됨 |
| 활동비 핸들러 (`activity_expense_handler.py`) | ⚠️ 문제 있음 | 3가지 역할이 한 파일에 혼재 |

**한 줄 요약**: FastAPI 자체는 문제없지만, **Service 계층이 없어서 비즈니스 로직이 Controller와 DAO에 흘러넘치고 있습니다.**

---

## 3. 잘 된 것들

### ✅ `db_models.py` — Java의 `@Entity`와 동일, 깔끔함

```python
class Person(Base):
    __tablename__ = "persons"
    id      = Column(String(20), primary_key=True)
    company = Column(Text)
    name    = Column(Text)
    ...
```

Java의 `@Entity` + JPA와 구조가 완전히 동일합니다.
테이블 정의만 하고 다른 로직이 없어서 깔끔합니다.

### ✅ `models.py` — Java의 `RequestDTO`와 동일, 깔끔함

```python
class InitPersonRequest(BaseModel):
    company: str
    name: str
    project_name: str = ""
```

Java의 `@RequestBody PersonDto`와 역할이 같습니다.
Pydantic이 자동으로 타입 검증과 에러 반환을 해주므로 잘 쓰고 있습니다.

### ✅ `utils/` 폴더 — 재사용 가능한 도구 모음, 방향은 맞음

`email_parser.py`, `milestone_utils.py`, `checklist_utils.py` 등
각각 단일 역할을 가진 유틸리티 함수들로 분리되어 있습니다.
Java의 `@Component` / `@Util` 클래스와 유사합니다.

---

## 4. 문제 있는 것들 (심각도 순)

---

### ❌ 문제 1: Service 계층이 없다 (가장 심각)

**Java라면 이렇게 해야 합니다:**
```
PersonController.java   → 요청을 받아서 PersonService를 호출
PersonService.java      → 비즈니스 규칙 처리 (LLM 요약, 예산 검증, 마일스톤 진행 등)
PersonRepository.java   → DB에서 SELECT/INSERT/UPDATE만
```

**지금 이 프로젝트는:**
```
main.py     → 요청 받기 + 비즈니스 로직 + db_crud 직접 호출
db_crud.py  → DB 작업 + 비즈니스 로직 (이메일 파싱 → 인원 생성)
```

Service 계층이 없어서 비즈니스 로직이 Controller(main.py)와 DAO(db_crud.py)에 나뉘어 들어가 있습니다.

**왜 문제인가?**
- 나중에 "이메일 파싱 방식을 바꾸고 싶다" → 어디를 고쳐야 하는지 찾기 어렵습니다
- 같은 로직(예: 인원 생성)을 두 군데서 부르면 코드가 중복됩니다
- 테스트를 짜기 어렵습니다 (DB와 비즈니스 로직이 붙어있어서)

---

### ⚠️ 문제 2: `main.py`에 비즈니스 로직이 들어있다 (Fat Controller)

`main.py`는 637줄입니다. Java 기준으로는 Controller가 이렇게 길면 안 됩니다.

**가장 대표적인 사례 — LLM 요약 로직 (main.py 223~267줄):**

```python
@app.post("/api/persons/{person_id}/llm-summarize")
async def llm_summarize(person_id: str, req: LLMSummarizeRequest):
    person = load_person(person_id)
    ...
    # ← 이 아래 30줄이 전부 비즈니스 로직!
    import os, httpx
    api_key = os.getenv("CLAUDE_API_KEY", "")
    if not api_key:
        summary = "[AI 요약 미리보기] ..."
    else:
        prompt = f"다음은 협력사 인원정보..."
        async with httpx.AsyncClient(timeout=20) as client:
            resp = await client.post("https://api.anthropic.com/v1/messages", ...)
            summary = resp.json()["content"][0]["text"].strip()
    person["llm_summary"] = summary
    update_person(person_id, person)
    return {"summary": summary}
```

Java로 치면 Controller 안에 `RestTemplate`으로 외부 API 호출하고, 응답 파싱하고, DB 저장까지 다 하는 격입니다.
이 로직은 `LLMService` 같은 별도 Service에 있어야 합니다.

**또 다른 사례 — 예산 검증 로직 (main.py 589~597줄):**

```python
@app.post("/api/activity-expense/submit")
async def submit_expenses(req: ActivityExpenseSubmitRequest):
    ...
    current = summary.get(req.project_name, 0)
    new_total = sum(i["amount"] for i in items)
    if current + new_total > 120_000:      # ← 비즈니스 규칙!
        raise HTTPException(400, "...")
```

"120,000원 초과 차단" 규칙은 Controller가 아닌 Service에 있어야 합니다.
지금은 Controller 안에 있어서, 나중에 한도를 바꾸거나 검증 방식을 바꾸면 main.py를 직접 고쳐야 합니다.

**또 다른 사례 — 마일스톤 상태 직접 변경 (main.py 330~344줄):**

```python
@app.post("/api/persons/{person_id}/milestone/1/step/1")
async def m1_step1(person_id: str, req: M1Step1SimpleRequest):
    person = load_person(person_id)
    ...
    person["milestone_1_hkim"]["step_1"].update({   # ← 비즈니스 상태 변경!
        "status": "completed",
        "uploaded_to_system": True,
        ...
    })
    person["milestone_1_hkim"]["step_2"]["status"] = "in_progress"  # ← 다음 단계 활성화!
    person = advance_step(person, 1, 1)
```

"M1 Step1 완료 → Step2 활성화"라는 규칙이 Controller 안에서 dict를 직접 조작합니다.
이 로직은 `MilestoneService`에 있어야 합니다.

---

### ⚠️ 문제 3: `db_crud.py`가 DAO인데 비즈니스 로직이 들어있다

`db_crud.py`의 `create_person_from_email` 함수를 보면:

```python
def create_person_from_email(data: dict) -> dict:
    # 1. 이메일 파싱 (비즈니스 로직!)
    parsed = parse_email(body, milestone=1)
    # 2. 프로젝트명 정규식 추출 (비즈니스 로직!)
    project_match = _re.search(r'(?:담당\s*프로젝트...)...', body)
    # 3. 기본값 결정 (비즈니스 로직!)
    company = extracted.get("company") or data.get("sender_name") or "미확인"
    # 4. DB 저장 (이건 DAO가 맞음)
    with get_session() as db:
        row = Person(id=person_id, company=company, ...)
        db.add(row)
```

Java로 치면 `PersonRepository`가 이메일을 파싱하고 이름을 추출하는 것과 같습니다.
Repository는 DB만 담당해야 하는데, 이메일 파싱 + 비즈니스 판단 + DB 저장을 한 함수에서 하고 있습니다.

이 함수는 3가지를 합니다:
1. **이메일 파싱** → `PersonService`의 역할
2. **비즈니스 판단** (이름/회사 추출 우선순위) → `PersonService`의 역할
3. **DB 저장** → `PersonRepository`의 역할

---

### ⚠️ 문제 4: `activity_expense_handler.py`에 3가지 역할이 혼재

이 파일 하나에서:
- **Excel 생성** (파일 생성 = View/Presentation)
- **예산 집계** `get_monthly_summary()` (비즈니스 로직 = Service)
- **JSON 파일 저장** `append_expense_items()` (데이터 저장 = DAO)

가 모두 들어있습니다.

Java로 치면 `ExpenseService`, `ExpenseRepository`, `ExcelGenerator`가 한 파일에 있는 격입니다.

---

### ⚠️ 문제 5: 코드 스타일 문제들 (작지만 쌓이면 문제)

**(a) import를 함수 안에서 하고 있음**

```python
# main.py 230줄
async def llm_summarize(...):
    import os, httpx  # ← 함수 안에서 import!
```
```python
# main.py 334줄
async def m1_step1(...):
    from datetime import datetime  # ← 함수 안에서 import!
```

Python에서는 특별한 이유(순환 참조 등)가 없으면 파일 최상단에 import해야 합니다.

**(b) import를 파일 중간에서 하고 있음**

```python
# main.py 272줄 — 파일 중간에 갑자기 import가 나옴!
from utils.pending_emails import (
    add_pending_email, get_pending_emails, confirm_email, reject_email
)

@app.post("/api/m1/incoming-email", ...)
async def receive_incoming_email(...):
```

모든 import는 파일 최상단에 모아두는 것이 원칙입니다.

**(c) `__import__` 해킹**

```python
# main.py 415줄
"notification_date": __import__("datetime").datetime.now().strftime("%Y-%m-%d"),
```

`__import__("datetime")`은 꼼수입니다.
파일 상단에 `from datetime import datetime`을 추가하면 됩니다.

**(d) 같은 함수를 두 번 호출**

```python
# main.py 291줄
return {"emails": get_pending_emails(), "count": len(get_pending_emails())}
#                 ^^^^ 한 번 호출            ^^^^ 또 한 번 호출 (비효율)
```

결과를 변수에 담아서 재사용해야 합니다:
```python
emails = get_pending_emails()
return {"emails": emails, "count": len(emails)}
```

**(e) 죽은 코드 — `data_handler.py`**

`data_handler.py`는 예전에 JSON 파일 기반이었을 때 쓰던 파일입니다.
지금은 `db_crud.py`가 모든 역할을 대신하고 있어서 `data_handler.py`는 더 이상 `main.py`에서 import하지 않습니다.
하지만 파일은 남아있어서 혼란을 줍니다.

---

## 5. 이상적인 구조와 현재 구조 비교

### 현재 구조 (실제)

```
main.py (637줄)
├── 라우팅 (Controller 역할) ✅
├── 비즈니스 로직 (Service 역할이 할 것) ⚠️
│   ├── LLM 요약 30줄
│   ├── 예산 검증 로직
│   ├── 마일스톤 상태 직접 변경
│   └── 파일 이름 생성 등
└── import 관리 문제 (중간에 import) ⚠️

db_crud.py (663줄)
├── DB 조회/저장 (DAO 역할) ✅
├── 이메일 파싱 + 비즈니스 판단 (Service 역할이 할 것) ⚠️
└── 데이터 변환 함수들 (`_person_to_dict` 등) (매퍼 역할)

activity_expense_handler.py (261줄)
├── Excel 파일 생성 (View 역할)
├── 예산 집계 (Service 역할)
└── JSON 파일 읽기/쓰기 (DAO 역할)
```

### 이상적인 구조 (FastAPI Best Practice 기준)

```
routers/
├── projects.py     ← 라우팅만 (Java @RestController)
├── persons.py      ← 라우팅만
├── expenses.py     ← 라우팅만
└── ai_triage.py    ← 라우팅만

services/
├── person_service.py    ← 비즈니스 로직 (Java @Service)
│   ├── create_from_email()
│   ├── summarize_with_llm()
│   └── process_milestone_step()
├── expense_service.py   ← 예산 검증, Excel 생성
└── triage_service.py    ← AI Triage 판단 로직

repositories/
├── person_repo.py   ← DB SELECT/INSERT/UPDATE만 (Java @Repository)
├── project_repo.py
└── triage_repo.py

schemas/              ← Pydantic 모델 (현재 models.py 역할)
├── person_schemas.py
└── project_schemas.py

models/               ← ORM 모델 (현재 db_models.py 역할)
└── db_models.py      ← 이미 잘 되어있음
```

---

## 6. 우선순위별 개선 권고

> **다시 한번: 지금 당장 고치지 않음. 언젠가 개선할 때 참고용.**

| 우선순위 | 문제 | 예상 작업 규모 | 이유 |
|---------|------|--------------|------|
| 🔴 높음 | Service 계층 분리 | 크다 (리팩토링) | 유지보수성에 가장 큰 영향 |
| 🔴 높음 | `main.py` 비즈니스 로직 제거 | 크다 | main.py가 너무 크고 복잡해짐 |
| 🟡 중간 | `db_crud.py` 역할 분리 | 중간 | DAO에 비즈니스 로직 혼재 |
| 🟡 중간 | `activity_expense_handler.py` 분리 | 중간 | 3개 역할 혼재 |
| 🟢 낮음 | import 위치 정리 | 작다 | 코드 스타일 문제 |
| 🟢 낮음 | `__import__` 해킹 제거 | 아주 작다 | 코드 품질 |
| 🟢 낮음 | `get_pending_emails()` 중복 호출 | 아주 작다 | 성능 |
| 🟢 낮음 | `data_handler.py` 삭제 | 아주 작다 | 죽은 코드 정리 |

---

## 7. 자주 하는 질문 (Q&A)

**Q. FastAPI를 선택한 게 잘못인가요?**

아닙니다. FastAPI는 이 프로젝트 규모에 매우 적합한 프레임워크입니다.
빠르고, 문서 자동화(Swagger)가 되고, 타입 검증이 자동으로 됩니다.
문제는 프레임워크가 아니라 **계층 분리 방식**에 있습니다.

**Q. Java Spring의 Controller-Service-DAO 패턴을 FastAPI에서도 똑같이 할 수 있나요?**

네, 완전히 가능합니다. FastAPI는 파이썬 파일을 자유롭게 나눌 수 있기 때문에
`routers/`, `services/`, `repositories/` 폴더로 구조를 잡으면
Java Spring과 거의 동일한 계층 분리가 됩니다.

**Q. 지금 당장 다 고쳐야 하나요?**

아닙니다. 이 프로젝트는 현재 기능적으로 잘 동작합니다.
문제가 되는 시점은 **기능이 더 많아지거나** 팀원이 늘거나 유지보수가 어려워질 때입니다.
지금은 구조를 이해하는 것만으로 충분하고,
새 기능을 추가할 때 점진적으로 개선해나갈 수 있습니다.

**Q. 이 구조가 왜 만들어졌나요?**

FastAPI는 Java처럼 구조를 강제하지 않습니다.
Spring은 `@Controller`, `@Service`, `@Repository` 어노테이션 자체가 계층을 강제하지만,
FastAPI는 모든 걸 하나의 파일에 써도 "문법적으로는" 문제가 없습니다.
그래서 빠르게 개발하다 보면 자연스럽게 한 파일에 여러 역할이 모이게 됩니다.
이건 FastAPI로 처음 개발할 때 매우 흔하게 발생하는 패턴입니다.

---

*이 리포트는 `docs/ARCHITECTURE_REVIEW.md`에 저장됩니다.*
*실제 리팩토링 시 이 문서를 기준으로 작업 범위를 정하세요.*
