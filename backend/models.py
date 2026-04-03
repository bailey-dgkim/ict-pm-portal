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
    project_type: Optional[str] = None  # system_reform, new_dev, improvement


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
    project_name: Optional[str] = ""   # 신규: 소속 프로젝트명


class UpdatePersonStatusRequest(BaseModel):
    """퇴소 진행상황 업데이트"""
    person_status: str                          # active | departure_pending | departed
    departure_progress: Optional[str] = ""      # 신청완료 | 승인대기 | 처리중 | 완료


class LLMSummarizeRequest(BaseModel):
    """M1: 이메일/파일 내용 LLM 요약"""
    content: str            # 요약할 텍스트 (이메일 본문 또는 파일 내용)
    source_label: Optional[str] = ""   # 출처 표시용 레이블


class M1ConsentDocRequest(BaseModel):
    """M1-2: 개인정보동의서 보관위치 저장"""
    consent_doc_location: str


class IncomingEmailRequest(BaseModel):
    """Power Automate → 이메일 감지 수신"""
    subject: str
    body: str
    sender_name: Optional[str] = ""
    sender_email: Optional[str] = ""
    received_at: Optional[str] = ""
    email_type: Optional[str] = "투입"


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


# ── Activity Expense Models ──────────────────────────────────────────────────

class ActivityExpenseRequest(BaseModel):
    sequence: int
    department: str = "판매시스템PM팀"
    department_code: str = "101YKLA"
    manager: str = "김정기"
    employee_id: str = "6427338"
    project_name: str
    purpose: str        # 사용목적: 식사 / 다과 / 교통비
    expense_type: str   # 유형: 식사 / 다과 / 교통비
    attendees: str
    date: str           # YYYY-MM-DD
    card_number: str = "4025-9610-8116-7500"
    approval_number: str
    location: str
    amount: int
    memo: str = ""


# ── 다중 실적 제출 모델 ───────────────────────────────────────────────────────

class ActivityExpenseItem(BaseModel):
    """단건 실적 항목 (다중 제출 시 리스트로 묶임)"""
    purpose: str
    expense_type: str
    attendees: str
    date: str                               # YYYY-MM-DD
    card_number: str = "4025-9610-8116-7500"
    approval_number: str
    location: str
    amount: int
    memo: str = ""


class ActivityExpenseSubmitRequest(BaseModel):
    """다중 실적 제출 요청"""
    department: str = "판매시스템PM팀"
    department_code: str = "101YKLA"
    manager: str = "김정기"
    employee_id: str = "6427338"
    project_name: str
    items: List[ActivityExpenseItem]        # 1개 이상
