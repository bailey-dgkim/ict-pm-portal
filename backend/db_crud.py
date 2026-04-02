"""
DB CRUD — same public signatures as data_handler.py + ai_triage_handler.py.
main.py can swap imports without changing endpoint logic.
"""
import json
import uuid
from datetime import datetime
from typing import Dict, List, Optional

from sqlalchemy.orm import Session

from database import get_session
from db_models import (
    Project, ProjectRisk,
    ChecklistAnswer, ChecklistConditional,
    Person, Milestone, MilestoneStep,
    AiTriage, AiTriageAnswer, AiTriageResult,
)

# milestone_number → JSON key used by existing endpoint code
_MILESTONE_KEYS = {
    1: "milestone_1_hkim",
    2: "milestone_2_access_card",
    3: "milestone_3_srms",
}
# How many steps each milestone has
_MILESTONE_STEPS = {1: 2, 2: 3, 3: 3}


def _now_str() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


# ── ID Generation ─────────────────────────────────────────────────────────────

def _next_id(db: Session, Model, prefix: str) -> str:
    last = db.query(Model).order_by(Model.id.desc()).first()
    if last:
        try:
            n = int(last.id.split("-")[1]) + 1
        except Exception:
            n = 1
    else:
        n = 1
    return f"{prefix}-{n:04d}"


# ── Project helpers ───────────────────────────────────────────────────────────

def _project_to_dict(project: Project) -> dict:
    answers: dict = {}
    for ca in project.checklist_answers:
        cond: dict | None = None
        if ca.conditionals:
            cond = {}
            for cc in ca.conditionals:
                try:
                    cond[cc.field_id] = json.loads(cc.value_text) if cc.value_text is not None else None
                except (json.JSONDecodeError, TypeError):
                    cond[cc.field_id] = cc.value_text
        answers[ca.item_id] = {
            "main": ca.main_answer,
            "notes": ca.notes,
            "conditional": cond,
        }

    return {
        "id":               project.id,
        "name":             project.name,
        "description":      project.description,
        "start_date":       project.start_date,
        "end_date":         project.end_date,
        "pm_name":          project.pm_name,
        "client":           project.client,
        "budget":           project.budget,
        "status":           project.status,
        "risks": [
            {
                "id":          r.id,
                "title":       r.title,
                "description": r.description,
                "severity":    r.severity,
                "probability": r.probability,
                "mitigation":  r.mitigation,
                "owner":       r.owner,
                "status":      r.status,
                "created_at":  r.created_at,
            }
            for r in project.risks
        ],
        "checklist_answers": answers,
        "created_at": project.created_at,
        "updated_at": project.updated_at,
    }


# ── Project CRUD ──────────────────────────────────────────────────────────────

def create_project(data: Dict) -> Dict:
    now = _now_str()
    with get_session() as db:
        project_id = _next_id(db, Project, "PRJ")
        row = Project(
            id          = project_id,
            name        = data.get("name", "Unnamed Project"),
            description = data.get("description"),
            status      = data.get("status", "planning"),
            pm_name     = data.get("pm_name"),
            client      = data.get("client"),
            budget      = data.get("budget"),
            start_date  = data.get("start_date"),
            end_date    = data.get("end_date"),
            created_at  = now,
            updated_at  = now,
        )
        db.add(row)
        db.flush()
        return {
            "id":               project_id,
            "name":             row.name,
            "description":      row.description,
            "start_date":       row.start_date,
            "end_date":         row.end_date,
            "pm_name":          row.pm_name,
            "client":           row.client,
            "budget":           row.budget,
            "status":           row.status,
            "risks":            [],
            "checklist_answers": {},
            "created_at":       now,
            "updated_at":       now,
        }


def load_project(project_id: str) -> Optional[Dict]:
    with get_session() as db:
        row = db.query(Project).filter_by(id=project_id).first()
        if not row:
            return None
        return _project_to_dict(row)


def save_project(project_id: str, project_data: Dict) -> None:
    """Updates scalar project fields only (risks/checklist handled by dedicated functions)."""
    now = _now_str()
    with get_session() as db:
        row = db.query(Project).filter_by(id=project_id).first()
        if not row:
            return
        row.name        = project_data.get("name", row.name)
        row.description = project_data.get("description", row.description)
        row.status      = project_data.get("status", row.status)
        row.pm_name     = project_data.get("pm_name", row.pm_name)
        row.client      = project_data.get("client", row.client)
        row.budget      = project_data.get("budget", row.budget)
        row.start_date  = project_data.get("start_date", row.start_date)
        row.end_date    = project_data.get("end_date", row.end_date)
        row.updated_at  = now


def load_all_projects() -> List[Dict]:
    with get_session() as db:
        rows = db.query(Project).order_by(Project.id).all()
        return [_project_to_dict(r) for r in rows]


def delete_project(project_id: str) -> bool:
    with get_session() as db:
        row = db.query(Project).filter_by(id=project_id).first()
        if not row:
            return False
        db.delete(row)
        return True


def project_to_summary(project: Dict) -> Dict:
    return {k: v for k, v in project.items() if k != "checklist_answers"}


def add_risk_to_project(project_id: str, risk_data: Dict) -> Optional[Dict]:
    now = _now_str()
    with get_session() as db:
        proj = db.query(Project).filter_by(id=project_id).first()
        if not proj:
            return None
        risk_id = str(uuid.uuid4())[:8]
        row = ProjectRisk(
            id          = risk_id,
            project_id  = project_id,
            title       = risk_data.get("title", ""),
            description = risk_data.get("description", ""),
            severity    = risk_data.get("severity", "medium"),
            probability = risk_data.get("probability", "medium"),
            mitigation  = risk_data.get("mitigation", ""),
            owner       = risk_data.get("owner", ""),
            status      = risk_data.get("status", "open"),
            created_at  = now,
        )
        db.add(row)
        db.flush()
        return {
            "id":          risk_id,
            "title":       row.title,
            "description": row.description,
            "severity":    row.severity,
            "probability": row.probability,
            "mitigation":  row.mitigation,
            "owner":       row.owner,
            "status":      row.status,
            "created_at":  now,
        }


# ── Checklist Answers ─────────────────────────────────────────────────────────

def save_checklist_answers(project_id: str, answers: Dict) -> Optional[Dict]:
    """Upsert checklist answers. answers = {item_id: {main, notes, conditional}}"""
    with get_session() as db:
        proj = db.query(Project).filter_by(id=project_id).first()
        if not proj:
            return None

        for item_id, ans in answers.items():
            main_answer = ans.get("main")
            notes       = ans.get("notes")
            conditional = ans.get("conditional") or {}

            ca = db.query(ChecklistAnswer).filter_by(
                project_id=project_id, item_id=item_id
            ).first()
            if not ca:
                ca = ChecklistAnswer(project_id=project_id, item_id=item_id)
                db.add(ca)
                db.flush()

            ca.main_answer = main_answer
            ca.notes       = notes

            # Delete old conditionals and re-insert
            for old in list(ca.conditionals):
                db.delete(old)
            db.flush()

            for field_id, value in conditional.items():
                db.add(ChecklistConditional(
                    answer_id  = ca.id,
                    field_id   = field_id,
                    value_text = json.dumps(value, ensure_ascii=False),
                ))

        db.flush()
        # Re-read and return full answers dict
        proj = db.query(Project).filter_by(id=project_id).first()
        return _project_to_dict(proj)["checklist_answers"]


def get_checklist_answers(project_id: str) -> Optional[Dict]:
    with get_session() as db:
        proj = db.query(Project).filter_by(id=project_id).first()
        if not proj:
            return None
        return _project_to_dict(proj)["checklist_answers"]


# ── Person helpers ────────────────────────────────────────────────────────────

def _person_to_dict(person: Person) -> dict:
    milestones_dict: dict = {}
    for m in person.milestones:
        key = _MILESTONE_KEYS[m.milestone_number]
        milestone_d: dict = {"status": m.status}
        for step in m.steps:
            step_d = {"status": step.status}
            step_d.update(step.step_data or {})
            milestone_d[f"step_{step.step_number}"] = step_d
        milestones_dict[key] = milestone_d

    bi: dict = {"company": person.company or "", "name": person.name or ""}
    if person.source_email:
        bi["source_email"] = person.source_email

    return {
        "id":         person.id,
        "basic_info": bi,
        **milestones_dict,
        "overall_status": {
            "overall_progress": person.overall_progress or 0,
            "current_milestone": person.current_milestone or 1,
            "current_step":      person.current_step or 1,
            "last_updated":      person.last_updated or "",
        },
        # ── 신규 필드 ──
        "project_name":         person.project_name or "",
        "person_status":        person.person_status or "active",
        "departure_progress":   person.departure_progress or "",
        "consent_doc_location": person.consent_doc_location or "",
        "llm_summary":          person.llm_summary or "",
        "created_at": person.created_at,
        "updated_at": person.updated_at,
    }


def _create_person_milestones(db: Session, person_id: str, m1_status: str = "in_progress") -> None:
    """Create default milestones + steps for a new person."""
    initial_statuses = {
        1: {"ms": m1_status, "steps": {"1": m1_status, "2": "not_started"}},
        2: {"ms": "not_started", "steps": {"1": "not_started", "2": "not_started", "3": "not_started"}},
        3: {"ms": "not_started", "steps": {"1": "not_started", "2": "not_started", "3": "not_started"}},
    }
    for m_num, cfg in initial_statuses.items():
        m_row = Milestone(person_id=person_id, milestone_number=m_num, status=cfg["ms"])
        db.add(m_row)
        db.flush()
        for s_num_str, s_status in cfg["steps"].items():
            db.add(MilestoneStep(
                milestone_id=m_row.id,
                step_number=int(s_num_str),
                status=s_status,
                step_data={},
            ))


def _sync_person_milestones(db: Session, person_id: str, data: dict) -> None:
    """Sync milestones + steps from a full person dict."""
    os_ = data.get("overall_status", {})

    for m_num, m_key in _MILESTONE_KEYS.items():
        m_data = data.get(m_key)
        if m_data is None:
            continue

        m_row = db.query(Milestone).filter_by(
            person_id=person_id, milestone_number=m_num
        ).first()
        if not m_row:
            m_row = Milestone(person_id=person_id, milestone_number=m_num)
            db.add(m_row)
            db.flush()

        m_row.status = m_data.get("status", m_row.status)

        step_keys = sorted(
            [k for k in m_data.keys() if k.startswith("step_")],
            key=lambda k: int(k.split("_")[1]),
        )
        for s_key in step_keys:
            s_num = int(s_key.split("_")[1])
            s_data = m_data.get(s_key, {})

            s_row = db.query(MilestoneStep).filter_by(
                milestone_id=m_row.id, step_number=s_num
            ).first()
            if not s_row:
                s_row = MilestoneStep(milestone_id=m_row.id, step_number=s_num)
                db.add(s_row)
                db.flush()

            s_row.status    = s_data.get("status", s_row.status or "not_started")
            s_row.step_data = {k: v for k, v in s_data.items() if k != "status"}


# ── Person CRUD ───────────────────────────────────────────────────────────────

def create_person(data: Dict) -> Dict:
    now = _now_str()
    with get_session() as db:
        person_id = _next_id(db, Person, "CPM")
        row = Person(
            id               = person_id,
            company          = data.get("company", ""),
            name             = data.get("name", ""),
            overall_progress = 0,
            current_milestone= 1,
            current_step     = 1,
            project_name     = data.get("project_name", ""),
            person_status    = "active",
            created_at       = now,
            updated_at       = now,
        )
        db.add(row)
        db.flush()
        _create_person_milestones(db, person_id)
        db.flush()
        row = db.query(Person).filter_by(id=person_id).first()
        return _person_to_dict(row)


def load_person(person_id: str) -> Optional[Dict]:
    with get_session() as db:
        row = db.query(Person).filter_by(id=person_id).first()
        if not row:
            return None
        return _person_to_dict(row)


def update_person(person_id: str, updates: Dict) -> Optional[Dict]:
    """Accept full person dict (as mutated by milestone endpoints in main.py)."""
    now = _now_str()
    with get_session() as db:
        row = db.query(Person).filter_by(id=person_id).first()
        if not row:
            return None

        bi  = updates.get("basic_info", {})
        os_ = updates.get("overall_status", {})

        row.company           = bi.get("company", row.company)
        row.name              = bi.get("name",    row.name)
        row.overall_progress  = os_.get("overall_progress",  row.overall_progress)
        row.current_milestone = os_.get("current_milestone", row.current_milestone)
        row.current_step      = os_.get("current_step",      row.current_step)
        row.last_updated      = os_.get("last_updated") or now
        row.source_email      = bi.get("source_email", row.source_email)
        row.updated_at        = now
        # 신규 필드 (직접 top-level 또는 basic_info에서 읽기)
        if updates.get("project_name") is not None:
            row.project_name = updates["project_name"]
        if updates.get("person_status") is not None:
            row.person_status = updates["person_status"]
        if updates.get("departure_progress") is not None:
            row.departure_progress = updates["departure_progress"]
        if updates.get("consent_doc_location") is not None:
            row.consent_doc_location = updates["consent_doc_location"]
        if updates.get("llm_summary") is not None:
            row.llm_summary = updates["llm_summary"]

        _sync_person_milestones(db, person_id, updates)

        db.flush()
        row = db.query(Person).filter_by(id=person_id).first()
        return _person_to_dict(row)


def load_all_persons() -> List[Dict]:
    with get_session() as db:
        rows = db.query(Person).order_by(Person.id).all()
        return [_person_to_dict(r) for r in rows]


def delete_person(person_id: str) -> bool:
    with get_session() as db:
        row = db.query(Person).filter_by(id=person_id).first()
        if not row:
            return False
        db.delete(row)
        return True


def create_person_from_email(data: dict, llm_data: dict = None) -> dict:
    from utils.email_parser import parse_email
    body   = data.get("body", "")
    parsed = parse_email(body, milestone=1)
    regex_extracted = parsed.get("extracted_data", {})
    # LLM 데이터 우선, 없으면 정규식 fallback
    extracted = {**regex_extracted, **(llm_data or {})}

    import re as _re
    company = (
        extracted.get("company")
        or extracted.get("company_name")
        or data.get("sender_name", "")
        or "미확인"
    )
    name = extracted.get("name") or data.get("sender_name", "") or "미확인"

    project_match = _re.search(r'(?:담당\s*프로젝트|프로젝트명?)\s*[:：]\s*([^\n\r]+)', body)
    project_name = project_match.group(1).strip() if project_match else ""

    source_email = {
        "subject":      data.get("subject", ""),
        "body":         body,
        "sender_name":  data.get("sender_name", ""),
        "sender_email": data.get("sender_email", ""),
        "received_at":  data.get("received_at", ""),
        "email_type":   data.get("email_type", "투입"),
    }

    now = _now_str()
    with get_session() as db:
        person_id = _next_id(db, Person, "CPM")
        row = Person(
            id               = person_id,
            company          = company,
            name             = name,
            project_name     = project_name,
            person_status    = "active",
            overall_progress = 0,
            current_milestone= 1,
            current_step     = 1,
            source_email     = source_email,
            created_at       = now,
            updated_at       = now,
        )
        db.add(row)
        db.flush()
        _create_person_milestones(db, person_id)
        db.flush()
        row = db.query(Person).filter_by(id=person_id).first()
        return _person_to_dict(row)


def person_to_summary(person: Dict) -> Dict:
    bi  = person.get("basic_info", {})
    os_ = person.get("overall_status", {})
    return {
        "id":               person.get("id"),
        "company":          bi.get("company", ""),
        "name":             bi.get("name", ""),
        "progress":         os_.get("overall_progress", 0),
        "current_milestone": os_.get("current_milestone", 1),
        "status_hkim":        person.get("milestone_1_hkim",      {}).get("status", "not_started"),
        "status_access_card": person.get("milestone_2_access_card", {}).get("status", "not_started"),
        "status_srms":        person.get("milestone_3_srms",       {}).get("status", "not_started"),
        "created_at":         person.get("created_at", ""),
        # 신규 필드
        "project_name":       person.get("project_name", ""),
        "person_status":      person.get("person_status", "active"),
        "departure_progress": person.get("departure_progress", ""),
        "has_source_email":   bool(bi.get("source_email")),
    }


# ── AI Triage helpers ─────────────────────────────────────────────────────────

def _triage_to_dict(triage: AiTriage) -> dict:
    answers = {}
    for a in triage.answers:
        try:
            answers[a.question_id] = json.loads(a.answer_value) if a.answer_value is not None else None
        except (json.JSONDecodeError, TypeError):
            answers[a.question_id] = a.answer_value

    result = None
    if triage.result:
        r = triage.result
        result = {
            "risk_level":          r.risk_level,
            "ai_types":            r.ai_types or [],
            "recommended_pattern": r.recommended_pattern,
            "required_controls":   r.required_controls or [],
            "eval_plan":           r.eval_plan,
            "ops_plan":            r.ops_plan,
            "prd_text":            r.prd_text,
            "rule_version":        r.rule_version,
            "created_at":          r.result_created_at,
        }

    return {
        "id":         triage.id,
        "title":      triage.title,
        "status":     triage.status,
        "answers":    answers,
        "created_by": triage.created_by,
        "created_at": triage.created_at,
        "updated_at": triage.updated_at,
        "result":     result,
    }


def _upsert_triage_answers(db: Session, triage_id: str, answers: dict) -> None:
    for q_id, value in answers.items():
        row = db.query(AiTriageAnswer).filter_by(
            triage_id=triage_id, question_id=q_id
        ).first()
        serialized = json.dumps(value, ensure_ascii=False) if value is not None else None
        if row:
            row.answer_value = serialized
        else:
            db.add(AiTriageAnswer(
                triage_id    = triage_id,
                question_id  = q_id,
                answer_value = serialized,
            ))


# ── AI Triage CRUD ────────────────────────────────────────────────────────────

def create_triage_draft(title: str, answers: Optional[Dict] = None, created_by: str = "") -> Dict:
    now = _now_str()
    with get_session() as db:
        triage_id = _next_id(db, AiTriage, "TRG")
        row = AiTriage(
            id         = triage_id,
            title      = title,
            status     = "draft",
            created_by = created_by,
            created_at = now,
            updated_at = now,
        )
        db.add(row)
        db.flush()
        if answers:
            _upsert_triage_answers(db, triage_id, answers)
        db.flush()
        row = db.query(AiTriage).filter_by(id=triage_id).first()
        return _triage_to_dict(row)


def load_triage(triage_id: str) -> Optional[Dict]:
    with get_session() as db:
        row = db.query(AiTriage).filter_by(id=triage_id).first()
        if not row:
            return None
        return _triage_to_dict(row)


def update_triage_draft(triage_id: str, title: Optional[str], answers: Optional[Dict]) -> Optional[Dict]:
    now = _now_str()
    with get_session() as db:
        row = db.query(AiTriage).filter_by(id=triage_id).first()
        if not row:
            return None
        if title is not None:
            row.title = title
        if answers is not None:
            # Delete old answers and re-insert
            for a in list(row.answers):
                db.delete(a)
            db.flush()
            _upsert_triage_answers(db, triage_id, answers)
        row.updated_at = now
        db.flush()
        row = db.query(AiTriage).filter_by(id=triage_id).first()
        return _triage_to_dict(row)


def submit_triage(triage_id: str, result: Dict) -> Optional[Dict]:
    now = _now_str()
    with get_session() as db:
        row = db.query(AiTriage).filter_by(id=triage_id).first()
        if not row:
            return None
        row.status     = "submitted"
        row.updated_at = now

        if row.result:
            db.delete(row.result)
            db.flush()

        db.add(AiTriageResult(
            triage_id           = triage_id,
            risk_level          = result.get("risk_level"),
            ai_types            = result.get("ai_types", []),
            recommended_pattern = result.get("recommended_pattern"),
            required_controls   = result.get("required_controls", []),
            eval_plan           = result.get("eval_plan"),
            ops_plan            = result.get("ops_plan"),
            prd_text            = result.get("prd_text"),
            rule_version        = result.get("rule_version"),
            result_created_at   = now,
        ))
        db.flush()
        row = db.query(AiTriage).filter_by(id=triage_id).first()
        return _triage_to_dict(row)


def load_all_triages() -> List[Dict]:
    with get_session() as db:
        rows = db.query(AiTriage).order_by(AiTriage.id.desc()).all()
        return [_triage_to_dict(r) for r in rows]


def triage_to_summary(t: Dict) -> Dict:
    result = t.get("result") or {}
    return {
        "id":         t.get("id"),
        "title":      t.get("title", ""),
        "status":     t.get("status", "draft"),
        "risk_level": result.get("risk_level"),
        "ai_types":   result.get("ai_types", []),
        "created_by": t.get("created_by", ""),
        "created_at": t.get("created_at", ""),
        "updated_at": t.get("updated_at", ""),
    }
