"""
ICT PM Portal - Data Handler
프로젝트(PRJ-XXXX)와 인원(CPM-XXXX) JSON 파일 관리.
"""

import json
import os
import uuid
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Any

BASE_DIR = Path(__file__).parent / "data"
PROJECTS_DIR = BASE_DIR / "projects"
PERSONS_DIR = BASE_DIR / "persons"

for d in [PROJECTS_DIR, PERSONS_DIR]:
    d.mkdir(parents=True, exist_ok=True)


def _now_str() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


# ── Project ID Generation ────────────────────────────────────────────────────

def _generate_project_id() -> str:
    existing = [f.stem for f in PROJECTS_DIR.glob("PRJ-*.json")]
    nums = []
    for name in existing:
        try:
            nums.append(int(name.replace("PRJ-", "")))
        except ValueError:
            pass
    next_num = max(nums, default=0) + 1
    return f"PRJ-{next_num:04d}"


# ── Project CRUD ─────────────────────────────────────────────────────────────

def create_project(data: Dict) -> Dict:
    project_id = _generate_project_id()
    now = _now_str()
    project = {
        "id": project_id,
        "name": data.get("name", "Unnamed Project"),
        "description": data.get("description", ""),
        "start_date": data.get("start_date", ""),
        "end_date": data.get("end_date", ""),
        "pm_name": data.get("pm_name", ""),
        "client": data.get("client", ""),
        "budget": data.get("budget", ""),
        "status": data.get("status", "planning"),
        "project_type": data.get("project_type", ""),
        "risks": [],
        "checklist_answers": {},
        "created_at": now,
        "updated_at": now,
    }
    save_project(project_id, project)
    return project


def save_project(project_id: str, project_data: Dict) -> None:
    path = PROJECTS_DIR / f"{project_id}.json"
    project_data["updated_at"] = _now_str()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(project_data, f, ensure_ascii=False, indent=2)


def load_project(project_id: str) -> Optional[Dict]:
    path = PROJECTS_DIR / f"{project_id}.json"
    if not path.exists():
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def load_all_projects() -> List[Dict]:
    projects = []
    for path in sorted(PROJECTS_DIR.glob("PRJ-*.json")):
        with open(path, "r", encoding="utf-8") as f:
            projects.append(json.load(f))
    return projects


def delete_project(project_id: str) -> bool:
    path = PROJECTS_DIR / f"{project_id}.json"
    if path.exists():
        path.unlink()
        return True
    return False


def project_to_summary(project: Dict) -> Dict:
    """리스트 표시용 요약 정보 (checklist_answers 제외)"""
    return {k: v for k, v in project.items() if k != "checklist_answers"}


def add_risk_to_project(project_id: str, risk_data: Dict) -> Optional[Dict]:
    project = load_project(project_id)
    if not project:
        return None
    risk = {
        "id": str(uuid.uuid4())[:8],
        "title": risk_data.get("title", ""),
        "description": risk_data.get("description", ""),
        "severity": risk_data.get("severity", "medium"),
        "probability": risk_data.get("probability", "medium"),
        "mitigation": risk_data.get("mitigation", ""),
        "owner": risk_data.get("owner", ""),
        "status": risk_data.get("status", "open"),
        "created_at": _now_str(),
    }
    project.setdefault("risks", []).append(risk)
    save_project(project_id, project)
    return risk


# ── Checklist Answers ────────────────────────────────────────────────────────

def save_checklist_answers(project_id: str, answers: Dict) -> Optional[Dict]:
    project = load_project(project_id)
    if not project:
        return None
    project.setdefault("checklist_answers", {}).update(answers)
    save_project(project_id, project)
    return project["checklist_answers"]


def get_checklist_answers(project_id: str) -> Optional[Dict]:
    project = load_project(project_id)
    if not project:
        return None
    return project.get("checklist_answers", {})


# ── Person CRUD (copied from cooperation-person-management) ──────────────────

def _generate_person_id() -> str:
    existing = [f.stem for f in PERSONS_DIR.glob("CPM-*.json")]
    nums = []
    for name in existing:
        try:
            nums.append(int(name.replace("CPM-", "")))
        except ValueError:
            pass
    next_num = max(nums, default=0) + 1
    return f"CPM-{next_num:04d}"


def create_person(data: Dict) -> Dict:
    person_id = _generate_person_id()
    now = _now_str()
    person = {
        "id": person_id,
        "basic_info": {
            "company": data.get("company", ""),
            "name": data.get("name", ""),
        },
        "milestone_1_hkim": {
            "status": "in_progress",
            "step_1": {"status": "in_progress", "email_sent": False},
            "step_2": {"status": "not_started"},
        },
        "milestone_2_access_card": {
            "status": "not_started",
            "step_1": {"status": "not_started"},
            "step_2": {"status": "not_started"},
            "step_3": {"status": "not_started"},
        },
        "milestone_3_srms": {
            "status": "not_started",
            "step_1": {"status": "not_started"},
            "step_2": {"status": "not_started"},
            "step_3": {"status": "not_started"},
        },
        "overall_status": {
            "overall_progress": 0,
            "current_milestone": 1,
            "current_step": 1,
        },
        "created_at": now,
        "updated_at": now,
    }
    _save_person(person_id, person)
    return person


def _save_person(person_id: str, person_data: Dict) -> None:
    path = PERSONS_DIR / f"{person_id}.json"
    person_data["updated_at"] = _now_str()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(person_data, f, ensure_ascii=False, indent=2)


def load_person(person_id: str) -> Optional[Dict]:
    path = PERSONS_DIR / f"{person_id}.json"
    if not path.exists():
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def update_person(person_id: str, updates: Dict) -> Optional[Dict]:
    person = load_person(person_id)
    if not person:
        return None
    person.update(updates)
    _save_person(person_id, person)
    return person


def load_all_persons() -> List[Dict]:
    persons = []
    for path in sorted(PERSONS_DIR.glob("CPM-*.json")):
        with open(path, "r", encoding="utf-8") as f:
            persons.append(json.load(f))
    return persons


def create_person_from_email(data: dict) -> dict:
    """Power Automate 이메일 데이터로 CPM 자동 생성."""
    from utils.email_parser import parse_email
    body = data.get("body", "")
    parsed = parse_email(body, milestone=1)
    extracted = parsed.get("extracted_data", {})

    import re as _re
    company = (
        extracted.get("company")
        or extracted.get("company_name")
        or data.get("sender_name", "")
        or "미확인"
    )
    name = extracted.get("name") or data.get("sender_name", "") or "미확인"

    # 담당 프로젝트 추출
    project_match = _re.search(r'(?:담당\s*프로젝트|프로젝트명?)\s*[:：]\s*([^\n\r]+)', body)
    project_name = project_match.group(1).strip() if project_match else ""

    person_id = _generate_person_id()
    now = _now_str()
    person = {
        "id": person_id,
        "project_name": project_name,
        "person_status": "active",
        "basic_info": {
            "company": company,
            "name": name,
            "source_email": {
                "subject": data.get("subject", ""),
                "body": body,
                "sender_name": data.get("sender_name", ""),
                "sender_email": data.get("sender_email", ""),
                "received_at": data.get("received_at", ""),
                "email_type": data.get("email_type", "투입"),
            },
        },
        "milestone_1_hkim": {
            "status": "in_progress",
            "step_1": {"status": "in_progress"},
            "step_2": {"status": "not_started"},
        },
        "milestone_2_access_card": {
            "status": "not_started",
            "step_1": {"status": "not_started"},
            "step_2": {"status": "not_started"},
            "step_3": {"status": "not_started"},
        },
        "milestone_3_srms": {
            "status": "not_started",
            "step_1": {"status": "not_started"},
            "step_2": {"status": "not_started"},
            "step_3": {"status": "not_started"},
        },
        "overall_status": {
            "overall_progress": 0,
            "current_milestone": 1,
            "current_step": 1,
        },
        "created_at": now,
        "updated_at": now,
    }
    _save_person(person_id, person)
    return person


def person_to_summary(person: Dict) -> Dict:
    bi = person.get("basic_info", {})
    os_ = person.get("overall_status", {})
    return {
        "id": person.get("id"),
        "company": bi.get("company", ""),
        "name": bi.get("name", ""),
        "progress": os_.get("overall_progress", 0),
        "current_milestone": os_.get("current_milestone", 1),
        "status_hkim": person.get("milestone_1_hkim", {}).get("status", "not_started"),
        "status_access_card": person.get("milestone_2_access_card", {}).get("status", "not_started"),
        "status_srms": person.get("milestone_3_srms", {}).get("status", "not_started"),
        "created_at": person.get("created_at", ""),
    }
