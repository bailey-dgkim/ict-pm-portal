"""
메일 감지 → 사용자 승인 대기 → 인원 생성 흐름 지원.
backend/data/pending_emails.json 에 저장.
"""
import json
import uuid
from datetime import datetime
from pathlib import Path

_PENDING_FILE = Path(__file__).parent.parent / "data" / "pending_emails.json"


def _load() -> list:
    if not _PENDING_FILE.exists():
        return []
    return json.loads(_PENDING_FILE.read_text(encoding="utf-8"))


def _save(records: list):
    _PENDING_FILE.parent.mkdir(parents=True, exist_ok=True)
    _PENDING_FILE.write_text(
        json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def add_pending_email(subject: str, body: str, sender_name: str, sender_email: str, received_at: str, email_type: str = "투입") -> dict:
    records = _load()
    email_id = f"PE-{str(uuid.uuid4())[:8]}"
    entry = {
        "id": email_id,
        "subject": subject,
        "body": body,
        "sender_name": sender_name,
        "sender_email": sender_email,
        "received_at": received_at or datetime.now().strftime("%Y-%m-%d %H:%M"),
        "email_type": email_type,
        "status": "pending",   # pending | confirmed | rejected
        "created_at": datetime.now().isoformat(timespec="seconds"),
    }
    records.append(entry)
    _save(records)
    return entry


def get_pending_emails() -> list:
    return [r for r in _load() if r.get("status") == "pending"]


def confirm_email(email_id: str) -> dict | None:
    records = _load()
    for r in records:
        if r["id"] == email_id:
            r["status"] = "confirmed"
            _save(records)
            return r
    return None


def reject_email(email_id: str) -> bool:
    records = _load()
    for r in records:
        if r["id"] == email_id:
            r["status"] = "rejected"
            _save(records)
            return True
    return False
