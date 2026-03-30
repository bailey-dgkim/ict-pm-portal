"""
ICT PM Portal - FastAPI Backend
"""

import json
from pathlib import Path
from typing import Optional, Dict, Any

from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware

from models import (
    CreateProjectRequest, UpdateProjectRequest, AddRiskRequest,
    SaveChecklistAnswersRequest,
    InitPersonRequest, M1Step1Request, M1Step1SimpleRequest, M1Step2Request,
    M2Step1Request, M2Step2Request, M2Step3Request,
    SendNotificationRequest, M3Step1Request, M3Step2Request, M3Step3Request,
    AiTriageDraftRequest, AiTriageUpdateRequest,
    PersonFromEmailRequest,
)
from db_crud import (
    create_project, load_project, save_project, load_all_projects,
    delete_project, project_to_summary, add_risk_to_project,
    save_checklist_answers, get_checklist_answers,
    create_person, load_person, update_person, load_all_persons, person_to_summary,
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
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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


@app.get("/api/persons/{person_id}")
async def get_person(person_id: str):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    return {"person": person}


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

@app.post("/api/persons/{person_id}/milestone/{milestone_num}/parse-email")
async def parse_email_endpoint(person_id: str, milestone_num: int, body: dict = Body(...)):
    person = load_person(person_id)
    if not person:
        raise HTTPException(404, "Person not found")
    email_content = body.get("email_content", "")
    if not email_content.strip():
        raise HTTPException(400, "email_content is required")
    result = _parse_email(email_content, milestone_num)
    return {
        "person": person,
        **result,  # extracted_data, confidence, fields_status, total_fields, extracted_count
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
    item = load_triage(triage_id)
    if not item:
        raise HTTPException(404, "Triage not found")
    result = run_triage(item.get("answers", {}))
    item = submit_triage(triage_id, result)
    return {"item": item}


@app.get("/api/ai-triage/{triage_id}")
async def get_triage(triage_id: str):
    item = load_triage(triage_id)
    if not item:
        raise HTTPException(404, "Triage not found")
    return {"item": item}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
