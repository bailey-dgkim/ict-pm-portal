"""
PM 활동비 실적 관리 — Excel 생성 + 이메일 발송 + JSON 저장 핸들러.
openpyxl 사용 (requirements.txt에 포함됨).
SMTP 설정은 .env 파일 또는 환경변수로 관리.
"""

import io
import json
import os
import smtplib
from datetime import datetime
from email import encoders
from email.mime.base import MIMEBase
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import PatternFill, Font, Alignment, Border, Side

# ── 상수 ──────────────────────────────────────────────────────────────────────

HEADERS = [
    "구분", "보직", "보직코드", "담당자", "사번", "프로젝트명",
    "사용목적", "유형", "참석자(PM)", "일자", "법인카드번호",
    "승인번호", "장소", "사용금액", "비고",
]
COL_WIDTHS = [8, 18, 14, 10, 12, 30, 10, 10, 20, 14, 22, 14, 16, 12, 16]
MONTHLY_BUDGET = 120_000
EXPENSES_FILE = Path(__file__).parent / "data" / "activity_expenses.json"

# 헤더 스타일
_HEADER_FILL = PatternFill(start_color="1F4E78", end_color="1F4E78", fill_type="solid")
_HEADER_FONT = Font(color="FFFFFF", bold=True, size=10, name="맑은 고딕")
_DATA_FONT   = Font(size=10, name="맑은 고딕")
_CENTER      = Alignment(horizontal="center", vertical="center", wrap_text=False)
_LEFT        = Alignment(horizontal="left",   vertical="center", wrap_text=False)
_RIGHT       = Alignment(horizontal="right",  vertical="center", wrap_text=False)
_THIN        = Side(border_style="thin", color="D0D7DE")
_BORDER      = Border(left=_THIN, right=_THIN, top=_THIN, bottom=_THIN)

COL_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O"]


# ── JSON 저장/로드 ─────────────────────────────────────────────────────────────

def load_expense_records() -> list:
    """activity_expenses.json 에서 전체 실적 목록 반환."""
    if not EXPENSES_FILE.exists():
        return []
    return json.loads(EXPENSES_FILE.read_text(encoding="utf-8"))


def save_expense_records(records: list):
    EXPENSES_FILE.parent.mkdir(parents=True, exist_ok=True)
    EXPENSES_FILE.write_text(
        json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def get_monthly_summary(year_month: str) -> dict:
    """year_month: 'YYYY-MM'. {project_name: total_amount} 반환."""
    records = load_expense_records()
    summary: dict = {}
    for r in records:
        if r.get("month") == year_month:
            p = r["project_name"]
            summary[p] = summary.get(p, 0) + r.get("amount", 0)
    return summary


def append_expense_items(project_name: str, items: list, month: str):
    """items: list of dicts. 각 item을 EXP-XXXX ID로 저장."""
    records = load_expense_records()
    nums = [
        int(r["id"].split("-")[1])
        for r in records
        if r.get("id", "").startswith("EXP-")
    ]
    next_num = max(nums, default=0) + 1
    now_str = datetime.now().isoformat(timespec="seconds")
    for item in items:
        records.append({
            "id": f"EXP-{next_num:04d}",
            "project_name": project_name,
            "month": month,
            **item,
            "submitted_at": now_str,
        })
        next_num += 1
    save_expense_records(records)


# ── Excel 생성 (다중 행 지원) ──────────────────────────────────────────────────

def _write_header(ws):
    for col_idx, header in enumerate(HEADERS, start=1):
        cell = ws.cell(row=1, column=col_idx, value=header)
        cell.fill      = _HEADER_FILL
        cell.font      = _HEADER_FONT
        cell.alignment = _CENTER
        cell.border    = _BORDER
    ws.row_dimensions[1].height = 22
    for letter, width in zip(COL_LETTERS, COL_WIDTHS):
        ws.column_dimensions[letter].width = width


def _write_data_row(ws, row_num: int, seq: int, meta: dict, item: dict):
    """
    meta: department, department_code, manager, employee_id, project_name
    item: purpose, expense_type, attendees, date, card_number,
          approval_number, location, amount, memo
    """
    values = [
        seq,
        meta.get("department", ""),
        meta.get("department_code", ""),
        meta.get("manager", ""),
        meta.get("employee_id", ""),
        meta.get("project_name", ""),
        item.get("purpose", ""),
        item.get("expense_type", ""),
        item.get("attendees", ""),
        item.get("date", ""),
        item.get("card_number", ""),
        item.get("approval_number", ""),
        item.get("location", ""),
        item.get("amount", 0),
        item.get("memo", ""),
    ]
    for col_idx, value in enumerate(values, start=1):
        cell = ws.cell(row=row_num, column=col_idx, value=value)
        cell.font   = _DATA_FONT
        cell.border = _BORDER
        if col_idx == 1:
            cell.alignment = _CENTER
        elif col_idx == 14:
            cell.alignment = _RIGHT
        else:
            cell.alignment = _LEFT
    ws.row_dimensions[row_num].height = 20


def generate_expense_excel(meta: dict, items: list) -> io.BytesIO:
    """
    meta: department, department_code, manager, employee_id, project_name
    items: list of expense dicts (purpose, expense_type, attendees, date,
           card_number, approval_number, location, amount, memo)
    구분(sequence) = 리스트 내 1-based 인덱스
    """
    wb = Workbook()
    ws = wb.active
    ws.title = "PM활동비"
    _write_header(ws)
    for idx, item in enumerate(items, start=1):
        _write_data_row(ws, row_num=idx + 1, seq=idx, meta=meta, item=item)
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return output


# ── 이메일 발송 ───────────────────────────────────────────────────────────────

_MAIL_BODY = """\
안녕하세요 매니저님.

유첨과 같이 PM 활동비 실적내역을 송부 드립니다.

업무 도움주셔서 감사합니다.

감사합니다.

김동건 드림

김동건 | 판매시스템PM 팀 | ICT 본부
T : +82 1043796098
Bailey Kim / Sales System PM Team / ICT Division
Hyundai Motor Group"""


def _build_email_msg(user: str, excel_buf: io.BytesIO, filename: str) -> MIMEMultipart:
    msg = MIMEMultipart()
    msg["From"]    = user
    msg["To"]      = "donggun.kim@hyundai.com"
    msg["Cc"]      = "kjk9901@hyundai.com"
    msg["Subject"] = "PM 활동비 실적내역 송부"
    msg.attach(MIMEText(_MAIL_BODY, "plain", "utf-8"))
    part = MIMEBase("application", "vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    part.set_payload(excel_buf.read())
    encoders.encode_base64(part)
    part.add_header("Content-Disposition", "attachment", filename=("utf-8", "", filename))
    msg.attach(part)
    return msg


def send_expense_email(meta: dict, items: list) -> dict:
    host     = os.getenv("SMTP_HOST", "")
    port     = int(os.getenv("SMTP_PORT", "587"))
    user     = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASSWORD", "")
    use_tls  = os.getenv("SMTP_USE_TLS", "true").lower() == "true"
    if not host:
        raise ValueError("SMTP_HOST가 설정되지 않았습니다. backend/.env 파일을 확인하세요.")
    if not password:
        raise ValueError("SMTP_PASSWORD가 설정되지 않았습니다. backend/.env 파일을 확인하세요.")
    date_str = items[0]["date"].replace("-", "")
    filename = f"PM활동비_{meta['manager']}_{date_str}.xlsx"
    excel_buf = generate_expense_excel(meta, items)
    msg = _build_email_msg(user, excel_buf, filename)
    with smtplib.SMTP(host, port, timeout=10) as smtp:
        if use_tls:
            smtp.starttls()
        if user and password:
            smtp.login(user, password)
        smtp.sendmail(user, ["donggun.kim@hyundai.com", "kjk9901@hyundai.com"], msg.as_bytes())
    return {"success": True, "to": msg["To"], "cc": msg["Cc"], "filename": filename}


def generate_expense_eml(meta: dict, items: list):
    from email.header import Header
    date_str = items[0]["date"].replace("-", "")
    filename = f"PM활동비_{meta['manager']}_{date_str}.xlsx"
    excel_buf = generate_expense_excel(meta, items)
    msg = MIMEMultipart()
    msg["MIME-Version"] = "1.0"
    msg["From"]    = "donggun.kim@hyundai.com"
    msg["To"]      = "donggun.kim@hyundai.com"
    msg["Cc"]      = "kjk9901@hyundai.com"
    msg["Subject"] = Header("PM 활동비 실적내역 송부", "utf-8")
    msg.attach(MIMEText(_MAIL_BODY, "plain", "utf-8"))
    part = MIMEBase("application", "vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    part.set_payload(excel_buf.read())
    encoders.encode_base64(part)
    part.add_header("Content-Disposition", "attachment", filename=("utf-8", "", filename))
    msg.attach(part)
    eml_bytes = io.BytesIO(msg.as_bytes())
    eml_bytes.seek(0)
    return eml_bytes, filename


def send_via_outlook(meta: dict, items: list) -> dict:
    import tempfile
    import win32com.client
    date_str = items[0]["date"].replace("-", "")
    filename = f"PM활동비_{meta['manager']}_{date_str}.xlsx"
    excel_buf = generate_expense_excel(meta, items)
    tmp_path = os.path.join(tempfile.gettempdir(), filename)
    with open(tmp_path, "wb") as f:
        f.write(excel_buf.read())
    try:
        outlook = win32com.client.Dispatch("Outlook.Application")
        mail = outlook.CreateItem(0)
        mail.To      = "donggun.kim@hyundai.com"
        mail.CC      = "kjk9901@hyundai.com"
        mail.Subject = "PM 활동비 실적내역 송부"
        mail.Body    = _MAIL_BODY
        mail.Attachments.Add(tmp_path)
        mail.Send()
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
    return {"success": True, "to": "donggun.kim@hyundai.com", "filename": filename}
