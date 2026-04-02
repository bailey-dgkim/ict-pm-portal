"""
ICT PM Portal - FastAPI Backend
"""

import json
from dotenv import load_dotenv
load_dotenv()  # backend/.env 자동 로드 (SMTP 설정 포함)

from pathlib import Path
from typing import Optional, Dict, Any
from urllib.parse import quote

from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles

from models import (
    CreateProjectRequest, UpdateProjectRequest, AddRiskRequest,
    SaveChecklistAnswersRequest,
    InitPersonRequest, M1Step1Request, M1Step1SimpleRequest, M1Step2Request,
    M2Step1Request, M2Step2Request, M2Step3Request,
    SendNotificationRequest, M3Step1Request, M3Step2Request, M3Step3Request,
    AiTriageDraftRequest, AiTriageUpdateRequest,
    PersonFromEmailRequest,
    ActivityExpenseRequest,
    ActivityExpenseItem, ActivityExpenseSubmitRequest,
    UpdatePersonStatusRequest, LLMSummarizeRequest, M1ConsentDocRequest,
    IncomingEmailRequest,
)
from activity_expense_handler import (
    generate_expense_excel, send_expense_email, generate_expense_eml, send_via_outlook,
    get_monthly_summary, append_expense_items,
)
from db_crud import (
    create_project, load_project, save_project, load_all_projects,
    delete_project, project_to_summary, add_risk_to_project,
    save_checklist_answers, get_checklist_answers,
    create_person, load_person, update_person, load_all_persons, delete_person, person_to_summary,
    create_person_from_email,
    create_triage_draft, load_triage, update_triage_draft,
    submit_triage, load_all_triages, triage_to_summary,
)
from utils.ai_triage_engine import run_triage
from checklist_data import CHECKLIST_ITEMS, CATEGORY_INFO
from utils.checklist_utils import calculate_progress, validate_required_items
from utils.milestone_utils import advance_step, get_milestone_status_summary
from utils.email_parser import parse_email as _parse_email

from database import create_tables

app = FastAPI(title="ICT PM Portal API", version="1.0.0")


@app.on_event("startup")
async def startup():
    create_tables()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# React 빌드 파일 서빙
BUILD_DIR = Path(__file__).parent.parent / "frontend" / "build"
if BUILD_DIR.exists():
    app.mount("/static", StaticFiles(directory=BUILD_DIR / "static"), name="static")


# ══════════════════════════════════════════════════════════════════════════════
# PROJECT ENDPOINTS
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/projects")
async def list_projects(status: Optional[str] = None):
    projects = load_all_projects()
    summaries = [project_to_summary(p) for p in projects]
    if status:
        summaries = [p for p in summaries if p.get("status") == status]
    return {"projects": summaries}


@app.post("/api/projects", status_code=201)
async def create_project_endpoint(req: CreateProjectRequest):
    project = create_project(req.model_dump())
    return {"project": project_to_summary(project)}


@app.get("/api/projects/{project_id}")
async def get_project(project_id: str):
    project = load_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    return {"project": project}


@app.put("/api/projects/{project_id}")
async def update_project_endpoint(project_id: str, req: UpdateProjectRequest):
    project = load_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    project.update(update_data)
    save_project(project_id, project)
    return {"project": project_to_summary(project)}


@app.delete("/api/projects/{project_id}")
async def delete_project_endpoint(project_id: str):
    if not delete_project(project_id):
        raise HTTPException(404, "Project not found")
    return {"message": "Deleted"}


@app.post("/api/projects/{project_id}/risks", status_code=201)
async def add_risk(project_id: str, req: AddRiskRequest):
    risk = add_risk_to_project(project_id, req.model_dump())
    if not risk:
        raise HTTPException(404, "Project not found")
    return {"risk": risk}


# ══════════════════════════════════════════════════════════════════════════════
# CHECKLIST ENDPOINTS
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/checklist/template")
async def get_checklist_template():
    return {
        "categories": CATEGORY_INFO,
        "items": CHECKLIST_ITEMS,
        "total": len(CHECKLIST_ITEMS),
    }


@app.get("/api/projects/{project_id}/checklist")
async def get_project_checklist(project_id: str):
    project = load_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    answers = project.get("checklist_answers", {})
    # Merge template with saved answers
    items_with_answers = []
    for item in CHECKLIST_ITEMS:
        item_copy = dict(item)
        item_copy["answer"] = answers.get(item["id"])
        items_with_answers.append(item_copy)
    progress = calculate_progress(answers)
    return {
        "project_id": project_id,
        "items": items_with_answers,
        "categories": CATEGORY_INFO,
        "answers": answers,
        "progress": progress,
    }


@app.put("/api/projects/{project_id}/checklist/answers")
async def save_answers(project_id: str, req: SaveChecklistAnswersRequest):
    project = load_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    answers_dict = {k: v.model_dump() for k, v in req.answers.items()}
    saved = save_checklist_answers(project_id, answers_dict)
    progress = calculate_progress(saved)
    return {"answers": saved, "progress": progress}


@app.get("/api/projects/{project_id}/checklist/progress")
async def get_progress(project_id: str):
    project = load_project(project_id)
    if not project:
        raise HTTPException(404, "Project not found")
    answers = project.get("checklist_answers", {})
    progress = calculate_progress(answers)
    validation = validate_required_items(answers)
    return {"progress": progress, "validation": validation}


# ══════════════════════════════════════════════════════════════════════════════
# PERSON / MILESTONE ENDPOINTS
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/persons")
async def list_persons():
    persons = load_all_persons()
    return {"persons": [person_to_summary(p) for p in persons]}


@app.post("/api/persons/init", status_code=201)
async def init_person(req: InitPersonRequest):
    person = create_person(req.model_dump())
    return {"person": person}


@app.post("/api/persons/from-email", status_code=201)
async def person_from_email(req: PersonFromEmailRequest):
    """Power Automate → 이메일 수신 → CPM 자동 생성"""
    person = create_person_from_email(req.model_dump())
    return {"person": person}


@app.put("/api/persons/{person_id}/departure-status")
async def update_departure_status(person_id: str, req: UpdatePersonStatusRequest):
    """퇴소 진행상황 업데이트"""
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["person_status"]      = req.person_status
    person["departure_progress"] = req.departure_progress
    update_person(person_id, person)
    return {"person": person_to_summary(person)}


@app.put("/api/persons/{person_id}/consent-doc")
async def save_consent_doc(person_id: str, req: M1ConsentDocRequest):
    """M1-2: 개인정보동의서 보관위치 저장"""
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["consent_doc_location"] = req.consent_doc_location
    update_person(person_id, person)
    return {"consent_doc_location": req.consent_doc_location}


@app.post("/api/persons/{person_id}/llm-summarize")
async def llm_summarize(person_id: str, req: LLMSummarizeRequest):
    """M1: 이메일/파일 내용을 Claude API로 요약 → person에 저장"""
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")

    import os, asyncio
    api_key = os.getenv("ANTHROPIC_AUTH_TOKEN") or os.getenv("CLAUDE_API_KEY", "")
    base_url = os.getenv("ANTHROPIC_BASE_URL", "")

    if not api_key:
        summary = f"[AI 요약 미리보기] API Key가 설정되지 않았습니다. backend/.env에 ANTHROPIC_AUTH_TOKEN을 추가하면 실제 요약이 제공됩니다.\n\n입력 내용 길이: {len(req.content)}자"
    else:
        prompt = f"""다음은 협력사 인원정보 관련 이메일 내용입니다. 핵심 정보를 3-5줄로 한국어 요약해주세요.
이름, 소속회사, 연락처, 투입예정일, 직책 등 주요 정보를 우선적으로 정리해주세요.

---
{req.content[:6000]}
---

요약:"""
        try:
            summary = await asyncio.to_thread(_call_claude_sync, api_key, prompt, base_url)
        except Exception as e:
            raise HTTPException(500, f"LLM 요약 실패: {e}")

    person["llm_summary"] = summary
    update_person(person_id, person)
    return {"summary": summary}


# ── 메일 감지 (이메일 승인 대기 흐름) ─────────────────────────────────────────

from utils.pending_emails import (
    add_pending_email, get_pending_emails, confirm_email, reject_email
)


@app.post("/api/m1/incoming-email", status_code=201)
async def receive_incoming_email(req: IncomingEmailRequest):
    """Power Automate에서 협력사 인원정보 이메일 수신 → pending 저장 (사용자 승인 대기)"""
    entry = add_pending_email(
        subject=req.subject, body=req.body,
        sender_name=req.sender_name, sender_email=req.sender_email,
        received_at=req.received_at, email_type=req.email_type,
    )
    return {"id": entry["id"], "status": "pending"}


@app.get("/api/m1/pending-emails")
async def list_pending_emails():
    """프론트엔드 폴링 — 승인 대기 중인 이메일 목록"""
    return {"emails": get_pending_emails(), "count": len(get_pending_emails())}


@app.post("/api/m1/confirm-email/{email_id}", status_code=201)
async def confirm_pending_email(email_id: str):
    """사용자가 '저장' 선택 → 이메일로 인원 생성 + pending 확정"""
    entry = confirm_email(email_id)
    if not entry:
        raise HTTPException(404, "Pending email not found")
    # LLM으로 이메일 파싱해서 이름·회사 등 정확하게 추출
    llm_data = await _llm_parse_email(entry["body"], 1) or {}
    if llm_data.get("__not_personnel__"):
        llm_data = {}
    person = create_person_from_email({
        "subject": entry["subject"], "body": entry["body"],
        "sender_name": entry["sender_name"], "sender_email": entry["sender_email"],
        "received_at": entry["received_at"], "email_type": entry["email_type"],
    }, llm_data=llm_data)
    return {"person": person}


@app.delete("/api/m1/pending-emails/{email_id}")
async def reject_pending_email(email_id: str):
    """사용자가 '취소' 선택"""
    ok = reject_email(email_id)
    if not ok:
        raise HTTPException(404, "Pending email not found")
    return {"message": "rejected"}


@app.get("/api/persons/{person_id}")
async def get_person(person_id: str):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    return {"person": person}


@app.delete("/api/persons/{person_id}")
async def delete_person_endpoint(person_id: str):
    if not delete_person(person_id):
        raise HTTPException(404, "Person not found")
    return {"deleted": person_id}


# ── M1: HKIM ────────────────────────────────────────────────────────────────

@app.post("/api/persons/{person_id}/milestone/1/step/1")
async def m1_step1(person_id: str, req: M1Step1SimpleRequest):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    if not req.uploaded_to_system:
        raise HTTPException(400, "HKIM 시스템 입력 완료를 체크해주세요.")
    from datetime import datetime
    person["milestone_1_hkim"]["step_1"].update({
        "status": "completed",
        "uploaded_to_system": True,
        "completed_date": datetime.now().strftime("%Y-%m-%d"),
    })
    person["milestone_1_hkim"]["step_2"]["status"] = "in_progress"
    person = advance_step(person, 1, 1)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


@app.post("/api/persons/{person_id}/milestone/1/step/2")
async def m1_step2(person_id: str, req: M1Step2Request):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["milestone_1_hkim"]["step_2"].update({
        "status": "completed",
        "hkim_id": req.hkim_id,
        "hkim_password": req.hkim_password,
        "hkim_confirmed": req.hkim_confirmed,
    })
    person["milestone_1_hkim"]["status"] = "completed"
    person["milestone_2_access_card"]["status"] = "in_progress"
    person["milestone_2_access_card"]["step_1"]["status"] = "in_progress"
    person = advance_step(person, 1, 2)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


# ── M2: Access Card ──────────────────────────────────────────────────────────

@app.post("/api/persons/{person_id}/milestone/2/step/1")
async def m2_step1(person_id: str, req: M2Step1Request):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["milestone_2_access_card"]["step_1"].update({
        "status": "completed",
        "application_completed": req.application_completed,
        "application_date": req.application_date,
        "notes": req.notes,
    })
    person["milestone_2_access_card"]["step_2"]["status"] = "in_progress"
    person = advance_step(person, 2, 1)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


@app.post("/api/persons/{person_id}/milestone/2/step/2")
async def m2_step2(person_id: str, req: M2Step2Request):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["milestone_2_access_card"]["step_2"].update({
        "status": "completed",
        "security_training_completed": req.security_training_completed,
        "training_date": req.training_date,
        "training_score": req.training_score,
    })
    person["milestone_2_access_card"]["step_3"]["status"] = "in_progress"
    person = advance_step(person, 2, 2)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


@app.post("/api/persons/{person_id}/milestone/2/step/3")
async def m2_step3(person_id: str, req: M2Step3Request):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["milestone_2_access_card"]["step_3"].update({
        "status": "completed",
        "access_card_number": req.access_card_number,
        "it_email_reply": req.it_email_reply,
        "notification_sent": True,
        "notification_date": __import__("datetime").datetime.now().strftime("%Y-%m-%d"),
    })
    person["milestone_2_access_card"]["status"] = "completed"
    person["milestone_3_srms"]["status"] = "in_progress"
    person["milestone_3_srms"]["step_1"]["status"] = "in_progress"
    person = advance_step(person, 2, 3)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


@app.post("/api/persons/{person_id}/notification")
async def send_notification(person_id: str, req: SendNotificationRequest):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    # Mock notification send
    return {
        "success": True,
        "message": f"이메일이 {req.recipient_email}로 발송되었습니다.",
        "mock": True,
    }


# ── M3: SRMS ────────────────────────────────────────────────────────────────

@app.post("/api/persons/{person_id}/milestone/3/step/1")
async def m3_step1(person_id: str, req: M3Step1Request):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["milestone_3_srms"]["step_1"].update({
        "status": "completed",
        "request_completed": req.request_completed,
        "request_date": req.request_date,
    })
    person["milestone_3_srms"]["step_2"]["status"] = "in_progress"
    person = advance_step(person, 3, 1)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


@app.post("/api/persons/{person_id}/milestone/3/step/2")
async def m3_step2(person_id: str, req: M3Step2Request):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["milestone_3_srms"]["step_2"].update({
        "status": "completed",
        "srms_id": req.srms_id,
        "login_confirmed": req.login_confirmed,
    })
    person["milestone_3_srms"]["step_3"]["status"] = "in_progress"
    person = advance_step(person, 3, 2)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


@app.post("/api/persons/{person_id}/milestone/3/step/3")
async def m3_step3(person_id: str, req: M3Step3Request):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    person["milestone_3_srms"]["step_3"].update({
        "status": "completed",
        "permissions_configured": req.permissions_configured,
        "permission_level": req.permission_level,
        "notes": req.notes,
    })
    person["milestone_3_srms"]["status"] = "completed"
    person = advance_step(person, 3, 3)
    status = get_milestone_status_summary(person)
    update_person(person_id, person)
    return {"person": person, "milestone_status": status}


# ── Email Parsing ────────────────────────────────────────────────────────────

_MS_FIELDS = {
    1: {
        'keys': ['name', 'company', 'phone', 'email', 'birth_date', 'position', 'department'],
        'desc': 'HKIM 계정 신청 정보',
        'labels': {
            'name': '성명', 'company': '소속회사', 'phone': '연락처',
            'email': '이메일', 'birth_date': '생년월일(YYYY-MM-DD)',
            'position': '직급', 'department': '부서',
        },
    },
    2: {
        'keys': ['name', 'company', 'phone', 'birth_date', 'gender', 'nationality'],
        'desc': '출입증 발급 신청 정보',
        'labels': {
            'name': '성명', 'company': '소속회사', 'phone': '연락처',
            'birth_date': '생년월일(YYYY-MM-DD)', 'gender': '성별', 'nationality': '국적',
        },
    },
    3: {
        'keys': ['company_name', 'name', 'phone', 'external_email', 'birth_date', 'position'],
        'desc': 'SRMS 협력사 인원 등록 정보',
        'labels': {
            'company_name': '회사명', 'name': '성명', 'phone': '연락처',
            'external_email': '외부(개인)이메일', 'birth_date': '생년월일(YYYY-MM-DD)',
            'position': '직급(예: 사원/대리/과장/차장/부장)',
        },
    },
}

def _call_claude_sync(api_key: str, prompt: str, base_url: str = "") -> str:
    """Claude API 동기 호출 (urllib 사용, asyncio.to_thread에서 실행).
    base_url: 사내 프록시 URL (미지정 시 공식 API 사용)
    """
    import urllib.request, urllib.error, json as _json, ssl

    # Claude SDK 방식: base_url에 /v1/messages 붙이기
    endpoint = f"{base_url.rstrip('/')}/v1/messages" if base_url else "https://api.anthropic.com/v1/messages"

    payload = _json.dumps({
        "model": "claude-sonnet-4-6",
        "max_tokens": 2048,
        "messages": [{"role": "user", "content": prompt}],
    }).encode("utf-8")

    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        },
        method="POST",
    )
    # 사내망 SSL 인증서 검증 오류 대비 — 실패 시 unverified로 재시도
    for verify in (True, False):
        try:
            ctx = ssl.create_default_context() if verify else ssl._create_unverified_context()
            with urllib.request.urlopen(req, context=ctx, timeout=30) as resp:
                return _json.loads(resp.read())["content"][0]["text"].strip()
        except urllib.error.HTTPError as e:
            raise RuntimeError(f"Claude API {e.code}: {e.read().decode()[:300]}")
        except Exception:
            if verify:
                continue  # SSL 실패 → unverified로 재시도
            raise
    return ""


async def _llm_parse_email(email_content: str, milestone_num: int) -> dict | None:
    """Claude API로 이메일에서 구조화된 필드 추출. 실패 시 None 반환."""
    import os, re, json as _json, asyncio

    api_key = os.getenv("ANTHROPIC_AUTH_TOKEN") or os.getenv("CLAUDE_API_KEY", "")
    base_url = os.getenv("ANTHROPIC_BASE_URL", "")
    if not api_key:
        return None

    ms = _MS_FIELDS.get(milestone_num, _MS_FIELDS[3])
    field_lines = '\n'.join(f'  "{k}": {_json.dumps(v, ensure_ascii=False)}' for k, v in ms['labels'].items())

    prompt = f"""당신은 사내 IT PM 업무 보조 AI입니다.
아래 이메일이 협력사(외주) 인원 투입/등록 요청 이메일인지 먼저 판단하고,
맞다면 요청된 필드를 추출해 JSON으로 응답하세요.

[협력사 인원 이메일 판단 기준]
- 특정 인원의 이름·소속·연락처 등 개인정보가 포함되어 있고
- 사내 시스템 등록, 출입증 발급, 계정 신청, 업무 투입 등의 목적이 있으면 해당

[응답 형식 — JSON만, 코드블록 없이]
{{
  "is_personnel_email": true 또는 false,
  "reason": "판단 근거 한 줄",
  [아래 추출 필드들]
}}

[추출할 필드 (JSON key: 설명)]
{field_lines}

[규칙]
- is_personnel_email이 false이면 나머지 필드는 모두 null로 응답
- 이메일에서 찾을 수 없는 필드는 null
- 이름·회사명이 여럿이면 업무 투입 대상자(신청 주체 아님) 기준으로 추출
- birth_date는 YYYY-MM-DD 형식으로 변환
- phone은 010-XXXX-XXXX 형식으로 변환
- 값 앞뒤 공백·특수문자 제거
- JSON만 응답 (설명·마크다운·코드블록 없이)

[이메일 내용]
---
{email_content[:4000]}
---"""

    try:
        raw = await asyncio.to_thread(_call_claude_sync, api_key, prompt, base_url)
        # 코드블록(```json ... ```) 안의 JSON 우선 시도
        code_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', raw, re.DOTALL)
        if code_match:
            parsed = _json.loads(code_match.group(1))
        else:
            json_match = re.search(r'\{.*\}', raw, re.DOTALL)
            if not json_match:
                return None
            parsed = _json.loads(json_match.group())
        # 인원 정보 이메일이 아니라고 LLM이 판단한 경우
        if not parsed.get('is_personnel_email', True):
            return {'__not_personnel__': True}
        parsed.pop('is_personnel_email', None)
        parsed.pop('reason', None)
        return parsed
    except Exception as e:
        print(f"[LLM parse] 실패: {e}")
    return None


@app.post("/api/persons/{person_id}/milestone/{milestone_num}/parse-email")
async def parse_email_endpoint(person_id: str, milestone_num: int, body: dict = Body(...)):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    email_content = body.get("email_content", "")
    if not email_content.strip():
        raise HTTPException(400, "email_content is required")

    ms = _MS_FIELDS.get(milestone_num, _MS_FIELDS[3])
    result_keys = ms['keys']

    # LLM 파싱 시도
    llm_data = await _llm_parse_email(email_content, milestone_num)

    if llm_data and llm_data.get('__not_personnel__'):
        return {
            "person": person,
            "extracted_data": {},
            "confidence": 0,
            "fields_status": {k: 'missing' for k in result_keys},
            "total_fields": len(result_keys),
            "extracted_count": 0,
            "parse_mode": "llm",
            "not_personnel": True,
        }

    if llm_data:
        extracted = {k: v for k, v in llm_data.items() if v is not None and str(v).strip()}
        fields_status = {k: ('extracted' if k in extracted else 'missing') for k in result_keys}
        parse_mode = 'llm'
    else:
        # 정규식 fallback
        regex_result = _parse_email(email_content, milestone_num)
        extracted = regex_result['extracted_data']
        fields_status = regex_result['fields_status']
        parse_mode = 'regex'

    found = sum(1 for s in fields_status.values() if s == 'extracted')
    confidence = round(found / len(result_keys) * 100) if result_keys else 0

    return {
        "person": person,
        "extracted_data": extracted,
        "confidence": confidence,
        "fields_status": fields_status,
        "total_fields": len(result_keys),
        "extracted_count": found,
        "parse_mode": parse_mode,
    }


# ══════════════════════════════════════════════════════════════════════════════
# AI TRIAGE ENDPOINTS
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/ai-triage")
async def list_triages(risk_level: Optional[str] = None, search: Optional[str] = None):
    items = load_all_triages()
    summaries = [triage_to_summary(t) for t in items]
    if risk_level:
        summaries = [s for s in summaries if s.get("risk_level") == risk_level]
    if search:
        q = search.lower()
        summaries = [s for s in summaries if q in s.get("title", "").lower()]
    return {"items": summaries, "total": len(summaries)}


@app.post("/api/ai-triage/draft", status_code=201)
async def create_draft(req: AiTriageDraftRequest):
    item = create_triage_draft(req.title, req.answers, req.created_by or "")
    return {"item": item}


@app.put("/api/ai-triage/draft/{triage_id}")
async def update_draft(triage_id: str, req: AiTriageUpdateRequest):
    item = update_triage_draft(triage_id, req.title, req.answers)
    if not item:
        raise HTTPException(404, "Triage not found")
    return {"item": item}


@app.post("/api/ai-triage/submit/{triage_id}", status_code=200)
async def submit(triage_id: str):
    import os, asyncio
    item = load_triage(triage_id)
    if not item:
        raise HTTPException(404, "Triage not found")
    result = run_triage(item.get("answers", {}))

    # LLM으로 PRD 초안 품질 개선 (API 키 있을 때만)
    api_key = os.getenv("ANTHROPIC_AUTH_TOKEN") or os.getenv("CLAUDE_API_KEY", "")
    base_url = os.getenv("ANTHROPIC_BASE_URL", "")
    if api_key:
        try:
            enhance_prompt = f"""당신은 IT 프로젝트 PRD(제품요구사항문서) 전문가입니다.
아래 AI 도입 검토 초안을 읽고, 실무에서 바로 쓸 수 있도록 더 구체적이고 명확하게 다듬어 주세요.
초안의 구조([요구사항], [리스크&대응], [데이터&보안], [평가/테스트], [운영])는 유지하되,
각 섹션을 실무자가 바로 이해하고 실행할 수 있는 수준으로 보완해 주세요.

프로젝트명: {item.get('title', '')}
리스크 등급: {result.get('risk_level', '')}

[원본 초안]
{result.get('prd_text', '')}

위 초안을 개선한 PRD 본문만 출력하세요. (앞뒤 설명 없이)"""
            enhanced = await asyncio.to_thread(_call_claude_sync, api_key, enhance_prompt, base_url)
            if enhanced.strip():
                result["prd_text"] = enhanced.strip()
        except Exception as e:
            print(f"[Triage LLM enhance] 실패, rule engine 결과 사용: {e}")

    item = submit_triage(triage_id, result)
    return {"item": item}


@app.get("/api/ai-triage/{triage_id}")
async def get_triage(triage_id: str):
    item = load_triage(triage_id)
    if not item:
        raise HTTPException(404, "Triage not found")
    return {"item": item}


# ══════════════════════════════════════════════════════════════════════════════
# ACTIVITY EXPENSE ENDPOINTS
# ══════════════════════════════════════════════════════════════════════════════

_META_KEYS = ("department", "department_code", "manager", "employee_id", "project_name")


def _split_meta_items(req: ActivityExpenseSubmitRequest):
    data = req.model_dump()
    meta = {k: data[k] for k in _META_KEYS}
    items = data["items"]
    return meta, items


@app.get("/api/activity-expense/summary")
async def get_expense_summary(month: Optional[str] = None):
    """month: YYYY-MM (없으면 현재 월). 프로젝트별 사용금액 반환."""
    from datetime import datetime as _dt
    if not month:
        month = _dt.now().strftime("%Y-%m")
    summary = get_monthly_summary(month)
    return {"month": month, "budget": 120_000, "summary": summary}


@app.post("/api/activity-expense/submit")
async def submit_expenses(req: ActivityExpenseSubmitRequest):
    """다중 실적 제출: 예산 검증 → Excel 생성 → 기록 저장 → 파일 반환"""
    meta, items = _split_meta_items(req)
    month = items[0]["date"][:7]

    # 예산 검증
    summary = get_monthly_summary(month)
    current = summary.get(req.project_name, 0)
    new_total = sum(i["amount"] for i in items)
    if current + new_total > 120_000:
        raise HTTPException(
            400,
            f"이번 달 사용 실적을 초과합니다! "
            f"(현재 {current:,}원 + 입력 {new_total:,}원 = {current+new_total:,}원 > 120,000원)",
        )

    excel_bytes = generate_expense_excel(meta, items)
    append_expense_items(req.project_name, items, month)

    date_str = items[0]["date"].replace("-", "")
    filename = f"PM활동비_{req.manager}_{date_str}.xlsx"
    encoded_name = quote(filename)
    return StreamingResponse(
        excel_bytes,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename*=UTF-8''{encoded_name}"},
    )


@app.post("/api/activity-expense/send-outlook")
async def send_outlook_endpoint(req: ActivityExpenseSubmitRequest):
    """로컬 Outlook COM으로 Excel을 첨부해 자동 발송"""
    try:
        meta, items = _split_meta_items(req)
        result = send_via_outlook(meta, items)
        return result
    except Exception as e:
        raise HTTPException(500, str(e))


@app.post("/api/activity-expense/send-email")
async def send_email_endpoint(req: ActivityExpenseSubmitRequest):
    """SMTP로 Excel 첨부 이메일 발송"""
    try:
        meta, items = _split_meta_items(req)
        result = send_expense_email(meta, items)
        return result
    except Exception as e:
        raise HTTPException(500, str(e))


# React Router를 위한 catch-all (API 라우트 이외 모든 경로 → index.html)
@app.get("/")
@app.get("/{full_path:path}")
async def serve_react(full_path: str = ""):
    index = BUILD_DIR / "index.html"
    if BUILD_DIR.exists() and index.exists():
        return FileResponse(index)
    raise HTTPException(404, "프론트엔드 빌드 파일이 없습니다. npm run build를 먼저 실행하세요.")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8012, reload=False)

