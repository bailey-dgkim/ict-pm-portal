"""
일회성 마이그레이션: JSON 파일 → PostgreSQL
중복 실행 시 기존 데이터를 건너뜀 (idempotent).

실행:
    cd backend
    python migrate_json_to_db.py
"""
import json
import os
import sys
from pathlib import Path

# Ensure backend/ is on sys.path
sys.path.insert(0, str(Path(__file__).parent))

from dotenv import load_dotenv
load_dotenv()

from database import create_tables, get_session
from db_models import (
    Project, ProjectRisk, ChecklistAnswer, ChecklistConditional,
    Person, Milestone, MilestoneStep,
    AiTriage, AiTriageAnswer, AiTriageResult,
)

BASE = Path(__file__).parent / "data"
PROJECTS_DIR = BASE / "projects"
PERSONS_DIR  = BASE / "persons"
TRIAGE_DIR   = BASE / "ai_triage"

_MILESTONE_KEYS = {
    "milestone_1_hkim":       1,
    "milestone_2_access_card": 2,
    "milestone_3_srms":       3,
}


def migrate_projects():
    paths = sorted(PROJECTS_DIR.glob("PRJ-*.json"))
    print(f"\n[Projects] {len(paths)}개 파일 발견")

    with get_session() as db:
        for path in paths:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)

            pid = data["id"]
            if db.query(Project).filter_by(id=pid).first():
                print(f"  SKIP {pid} (already exists)")
                continue

            row = Project(
                id          = pid,
                name        = data.get("name", ""),
                description = data.get("description"),
                status      = data.get("status", "planning"),
                pm_name     = data.get("pm_name"),
                client      = data.get("client"),
                budget      = data.get("budget"),
                start_date  = data.get("start_date"),
                end_date    = data.get("end_date"),
                created_at  = data.get("created_at"),
                updated_at  = data.get("updated_at"),
            )
            db.add(row)
            db.flush()

            # Risks
            for r in data.get("risks", []):
                db.add(ProjectRisk(
                    id          = r["id"],
                    project_id  = pid,
                    title       = r.get("title", ""),
                    description = r.get("description", ""),
                    severity    = r.get("severity", "medium"),
                    probability = r.get("probability", "medium"),
                    mitigation  = r.get("mitigation", ""),
                    owner       = r.get("owner", ""),
                    status      = r.get("status", "open"),
                    created_at  = r.get("created_at"),
                ))

            # Checklist answers
            for item_id, ans in data.get("checklist_answers", {}).items():
                if ans is None:
                    continue
                ca = ChecklistAnswer(
                    project_id  = pid,
                    item_id     = item_id,
                    main_answer = ans.get("main"),
                    notes       = ans.get("notes"),
                )
                db.add(ca)
                db.flush()

                cond = ans.get("conditional") or {}
                for field_id, value in cond.items():
                    db.add(ChecklistConditional(
                        answer_id  = ca.id,
                        field_id   = field_id,
                        value_text = json.dumps(value, ensure_ascii=False),
                    ))

            print(f"  OK  {pid}")


def migrate_persons():
    paths = sorted(PERSONS_DIR.glob("CPM-*.json"))
    print(f"\n[Persons] {len(paths)}개 파일 발견")

    with get_session() as db:
        for path in paths:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)

            pid = data["id"]
            if db.query(Person).filter_by(id=pid).first():
                print(f"  SKIP {pid} (already exists)")
                continue

            bi  = data.get("basic_info", {})
            os_ = data.get("overall_status", {})

            source_email = bi.get("source_email")

            row = Person(
                id               = pid,
                company          = bi.get("company", ""),
                name             = bi.get("name", ""),
                overall_progress = os_.get("overall_progress", 0),
                current_milestone= os_.get("current_milestone", 1),
                current_step     = os_.get("current_step", 1),
                last_updated     = os_.get("last_updated"),
                source_email     = source_email,
                created_at       = data.get("created_at"),
                updated_at       = data.get("updated_at"),
            )
            db.add(row)
            db.flush()

            # Milestones + Steps
            for m_key, m_num in _MILESTONE_KEYS.items():
                m_data = data.get(m_key)
                if not m_data:
                    continue

                m_row = Milestone(
                    person_id        = pid,
                    milestone_number = m_num,
                    status           = m_data.get("status", "not_started"),
                )
                db.add(m_row)
                db.flush()

                step_keys = sorted(
                    [k for k in m_data.keys() if k.startswith("step_")],
                    key=lambda k: int(k.split("_")[1]),
                )
                for s_key in step_keys:
                    s_num  = int(s_key.split("_")[1])
                    s_data = m_data.get(s_key, {})
                    s_status = s_data.get("status", "not_started")
                    extra    = {k: v for k, v in s_data.items() if k != "status"}
                    db.add(MilestoneStep(
                        milestone_id = m_row.id,
                        step_number  = s_num,
                        status       = s_status,
                        step_data    = extra,
                    ))

            print(f"  OK  {pid}")


def migrate_triages():
    paths = sorted(TRIAGE_DIR.glob("TRG-*.json"))
    print(f"\n[AI Triage] {len(paths)}개 파일 발견")

    with get_session() as db:
        for path in paths:
            with open(path, encoding="utf-8") as f:
                data = json.load(f)

            tid = data["id"]
            if db.query(AiTriage).filter_by(id=tid).first():
                print(f"  SKIP {tid} (already exists)")
                continue

            row = AiTriage(
                id         = tid,
                title      = data.get("title", ""),
                status     = data.get("status", "draft"),
                created_by = data.get("created_by", ""),
                created_at = data.get("created_at"),
                updated_at = data.get("updated_at"),
            )
            db.add(row)
            db.flush()

            # Answers
            for q_id, value in (data.get("answers") or {}).items():
                db.add(AiTriageAnswer(
                    triage_id    = tid,
                    question_id  = q_id,
                    answer_value = json.dumps(value, ensure_ascii=False) if value is not None else None,
                ))

            # Result
            result = data.get("result")
            if result:
                db.add(AiTriageResult(
                    triage_id           = tid,
                    risk_level          = result.get("risk_level"),
                    ai_types            = result.get("ai_types", []),
                    recommended_pattern = result.get("recommended_pattern"),
                    required_controls   = result.get("required_controls", []),
                    eval_plan           = result.get("eval_plan"),
                    ops_plan            = result.get("ops_plan"),
                    prd_text            = result.get("prd_text"),
                    rule_version        = result.get("rule_version"),
                    result_created_at   = result.get("created_at"),
                ))

            print(f"  OK  {tid}")


if __name__ == "__main__":
    print("=== ICT PM Portal JSON → PostgreSQL 마이그레이션 ===")
    print("DB 테이블 생성 중...")
    create_tables()

    migrate_projects()
    migrate_persons()
    migrate_triages()

    print("\n=== 마이그레이션 완료 ===")
