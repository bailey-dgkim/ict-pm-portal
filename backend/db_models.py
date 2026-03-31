"""
SQLAlchemy ORM models for ICT PM Portal.
"""
from sqlalchemy import (
    Column, String, Integer, Text, ForeignKey, UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship

from database import Base


# ── Projects ──────────────────────────────────────────────────────────────────

class Project(Base):
    __tablename__ = "projects"

    id          = Column(String(20), primary_key=True)
    name        = Column(Text, nullable=False)
    description = Column(Text)
    status      = Column(String(20), default="planning")
    pm_name     = Column(Text)
    client      = Column(Text)
    budget      = Column(Text)
    start_date  = Column(Text)
    end_date    = Column(Text)
    created_at  = Column(Text)
    updated_at  = Column(Text)

    risks              = relationship("ProjectRisk",     back_populates="project", cascade="all, delete-orphan")
    checklist_answers  = relationship("ChecklistAnswer", back_populates="project", cascade="all, delete-orphan")


class ProjectRisk(Base):
    __tablename__ = "project_risks"

    id          = Column(String(20), primary_key=True)   # uuid[:8]
    project_id  = Column(String(20), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    title       = Column(Text)
    description = Column(Text)
    severity    = Column(String(20), default="medium")
    probability = Column(String(20), default="medium")
    mitigation  = Column(Text)
    owner       = Column(Text)
    status      = Column(String(20), default="open")
    created_at  = Column(Text)

    project = relationship("Project", back_populates="risks")


class ChecklistAnswer(Base):
    __tablename__ = "checklist_answers"
    __table_args__ = (UniqueConstraint("project_id", "item_id"),)

    id          = Column(Integer, primary_key=True, autoincrement=True)
    project_id  = Column(String(20), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    item_id     = Column(String(20), nullable=False)
    main_answer = Column(String(10))   # "yes" | "no"
    notes       = Column(Text)

    project     = relationship("Project", back_populates="checklist_answers")
    conditionals = relationship("ChecklistConditional", back_populates="answer", cascade="all, delete-orphan")


class ChecklistConditional(Base):
    __tablename__ = "checklist_conditionals"
    __table_args__ = (UniqueConstraint("answer_id", "field_id"),)

    id         = Column(Integer, primary_key=True, autoincrement=True)
    answer_id  = Column(Integer, ForeignKey("checklist_answers.id", ondelete="CASCADE"), nullable=False)
    field_id   = Column(String(100), nullable=False)
    value_text = Column(Text)   # json.dumps of actual value

    answer = relationship("ChecklistAnswer", back_populates="conditionals")


# ── Persons / Milestones ──────────────────────────────────────────────────────

class Person(Base):
    __tablename__ = "persons"

    id                = Column(String(20), primary_key=True)
    company           = Column(Text)
    name              = Column(Text)
    overall_progress  = Column(Integer, default=0)
    current_milestone = Column(Integer, default=1)
    current_step      = Column(Integer, default=1)
    last_updated      = Column(Text)
    source_email      = Column(JSONB)    # only for email-sourced persons
    created_at        = Column(Text)
    updated_at        = Column(Text)

    # ── 신규 필드 ──────────────────────────────────────────────
    project_name         = Column(Text)                       # 소속 프로젝트명
    person_status        = Column(Text, default="active")     # active | departure_pending | departed
    departure_progress   = Column(Text)                       # 신청완료 | 승인대기 | 처리중 | 완료
    consent_doc_location = Column(Text)                       # 개인정보동의서 보관 위치
    llm_summary          = Column(Text)                       # M1 AI 요약 결과

    milestones = relationship(
        "Milestone", back_populates="person",
        cascade="all, delete-orphan",
        order_by="Milestone.milestone_number",
    )


class Milestone(Base):
    __tablename__ = "milestones"
    __table_args__ = (UniqueConstraint("person_id", "milestone_number"),)

    id               = Column(Integer, primary_key=True, autoincrement=True)
    person_id        = Column(String(20), ForeignKey("persons.id", ondelete="CASCADE"), nullable=False)
    milestone_number = Column(Integer, nullable=False)   # 1 | 2 | 3
    status           = Column(String(20), default="not_started")
    started_at       = Column(Text)
    completed_at     = Column(Text)

    person = relationship("Person", back_populates="milestones")
    steps  = relationship(
        "MilestoneStep", back_populates="milestone",
        cascade="all, delete-orphan",
        order_by="MilestoneStep.step_number",
    )


class MilestoneStep(Base):
    __tablename__ = "milestone_steps"
    __table_args__ = (UniqueConstraint("milestone_id", "step_number"),)

    id           = Column(Integer, primary_key=True, autoincrement=True)
    milestone_id = Column(Integer, ForeignKey("milestones.id", ondelete="CASCADE"), nullable=False)
    step_number  = Column(Integer, nullable=False)    # 1 | 2 | 3
    status       = Column(String(20), default="not_started")
    completed_at = Column(Text)
    step_data    = Column(JSONB, default={})           # variable per-step fields

    milestone = relationship("Milestone", back_populates="steps")


# ── AI Triage ─────────────────────────────────────────────────────────────────

class AiTriage(Base):
    __tablename__ = "ai_triage"

    id         = Column(String(20), primary_key=True)
    title      = Column(Text)
    status     = Column(String(20), default="draft")
    created_by = Column(Text)
    created_at = Column(Text)
    updated_at = Column(Text)

    answers = relationship("AiTriageAnswer", back_populates="triage", cascade="all, delete-orphan")
    result  = relationship("AiTriageResult",  back_populates="triage", uselist=False, cascade="all, delete-orphan")


class AiTriageAnswer(Base):
    __tablename__ = "ai_triage_answers"
    __table_args__ = (UniqueConstraint("triage_id", "question_id"),)

    id           = Column(Integer, primary_key=True, autoincrement=True)
    triage_id    = Column(String(20), ForeignKey("ai_triage.id", ondelete="CASCADE"), nullable=False)
    question_id  = Column(String(20), nullable=False)
    answer_value = Column(Text)    # json.dumps of actual value

    triage = relationship("AiTriage", back_populates="answers")


class AiTriageResult(Base):
    __tablename__ = "ai_triage_results"

    triage_id           = Column(String(20), ForeignKey("ai_triage.id", ondelete="CASCADE"), primary_key=True)
    risk_level          = Column(String(20))
    ai_types            = Column(JSONB)    # list
    recommended_pattern = Column(Text)
    required_controls   = Column(JSONB)   # list
    eval_plan           = Column(Text)
    ops_plan            = Column(Text)
    prd_text            = Column(Text)
    rule_version        = Column(Text)
    result_created_at   = Column(Text)

    triage = relationship("AiTriage", back_populates="result")
