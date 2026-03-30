from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import date


# ── Project Models ──────────────────────────────────────────────────────────

class CreateProjectRequest(BaseModel):
    name: str
    description: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    pm_name: Optional[str] = None
    client: Optional[str] = None
    budget: Optional[str] = None
    status: Optional[str] = "planning"  # planning, active, completed, on_hold


class UpdateProjectRequest(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    pm_name: Optional[str] = None
    client: Optional[str] = None
    budget: Optional[str] = None
    status: Optional[str] = None


class AddRiskRequest(BaseModel):
    title: str
    description: Optional[str] = None
    severity: Optional[str] = "medium"  # low, medium, high, critical
    probability: Optional[str] = "medium"
    mitigation: Optional[str] = None
    owner: Optional[str] = None
    status: Optional[str] = "open"  # open, mitigating, resolved


# ── Checklist Models ────────────────────────────────────────────────────────

class ConditionalFieldValue(BaseModel):
    value: Any = None


class ChecklistAnswerValue(BaseModel):
    main: Optional[str] = None  # "yes", "no", or None
    notes: Optional[str] = None
    conditional: Optional[Dict[str, Any]] = None


class SaveChecklistAnswersRequest(BaseModel):
    answers: Dict[str, ChecklistAnswerValue]


# ── AI Triage Models ─────────────────────────────────────────────────────────

class AiTriageDraftRequest(BaseModel):
    title: str
    answers: Optional[Dict[str, Any]] = None
    created_by: Optional[str] = ""


class AiTriageUpdateRequest(BaseModel):
    title: Optional[str] = None
    answers: Optional[Dict[str, Any]] = None


# ── Person Models (copied from cooperation-person-management) ────────────────

class InitPersonRequest(BaseModel):
    company: str
    name: str


class ParseEmailRequest(BaseModel):
    email_content: str


class M1Step1Request(BaseModel):
    """HKIM 이메일 발송"""
    recipient_email: str
    person_name: str
    company: str


class M1Step2Request(BaseModel):
    """HKIM 계정 정보 입력"""
    hkim_id: Optional[str] = None
    hkim_password: Optional[str] = None
    hkim_confirmed: Optional[bool] = None


class M2Step1Request(BaseModel):
    """출입증 신청서 작성 확인"""
    application_completed: Optional[bool] = None
    application_date: Optional[str] = None
    notes: Optional[str] = None


class M2Step2Request(BaseModel):
    """보안 교육 이수"""
    security_training_completed: Optional[bool] = None
    training_date: Optional[str] = None
    training_score: Optional[int] = None


class M2Step3Request(BaseModel):
    """출입증 발급 완료"""
    access_card_number: Optional[str] = None
    it_email_reply: Optional[str] = None


class SendNotificationRequest(BaseModel):
    recipient_email: str
    person_name: str
    company: str


class M3Step1Request(BaseModel):
    """SRMS 계정 생성 요청"""
    request_completed: Optional[bool] = None
    request_date: Optional[str] = None


class M3Step2Request(BaseModel):
    """SRMS 로그인 확인"""
    srms_id: Optional[str] = None
    login_confirmed: Optional[bool] = None


class M3Step3Request(BaseModel):
    """SRMS 권한 설정"""
    permissions_configured: Optional[bool] = None
    permission_level: Optional[str] = None
    notes: Optional[str] = None


class PersonFromEmailRequest(BaseModel):
    """Power Automate에서 이메일 수신 시 자동 인원 생성"""
    subject: str
    body: str
    sender_name: Optional[str] = ""
    sender_email: Optional[str] = ""
    received_at: Optional[str] = ""
    email_type: Optional[str] = "투입"  # "투입" or "퇴소"


class M1Step1SimpleRequest(BaseModel):
    """HKIM 입력 완료 확인 (단순 체크)"""
    uploaded_to_system: bool = False
