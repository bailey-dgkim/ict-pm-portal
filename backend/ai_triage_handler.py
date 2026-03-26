"""
AI Triage Handler — JSON 파일 CRUD
기존 data_handler.py 패턴 동일: data/ai_triage/TRG-XXXX.json
"""
import json
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional

BASE_DIR = Path(__file__).parent / "data"
TRIAGE_DIR = BASE_DIR / "ai_triage"
TRIAGE_DIR.mkdir(parents=True, exist_ok=True)


def _now_str() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def _generate_triage_id() -> str:
    existing = [f.stem for f in TRIAGE_DIR.glob("TRG-*.json")]
    nums = []
    for name in existing:
        try:
            nums.append(int(name.replace("TRG-", "")))
        except ValueError:
            pass
    next_num = max(nums, default=0) + 1
    return f"TRG-{next_num:04d}"


def _save_triage(triage_id: str, data: Dict) -> None:
    path = TRIAGE_DIR / f"{triage_id}.json"
    data["updated_at"] = _now_str()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def create_triage_draft(title: str, answers: Optional[Dict] = None, created_by: str = "") -> Dict:
    triage_id = _generate_triage_id()
    now = _now_str()
    data = {
        "id": triage_id,
        "title": title,
        "status": "draft",
        "answers": answers or {},
        "created_by": created_by,
        "created_at": now,
        "updated_at": now,
        "result": None,
    }
    _save_triage(triage_id, data)
    return data


def load_triage(triage_id: str) -> Optional[Dict]:
    path = TRIAGE_DIR / f"{triage_id}.json"
    if not path.exists():
        return None
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def update_triage_draft(triage_id: str, title: Optional[str], answers: Optional[Dict]) -> Optional[Dict]:
    data = load_triage(triage_id)
    if not data:
        return None
    if title is not None:
        data["title"] = title
    if answers is not None:
        data["answers"] = answers
    _save_triage(triage_id, data)
    return data


def submit_triage(triage_id: str, result: Dict) -> Optional[Dict]:
    data = load_triage(triage_id)
    if not data:
        return None
    data["status"] = "submitted"
    data["result"] = {**result, "created_at": _now_str()}
    _save_triage(triage_id, data)
    return data


def load_all_triages() -> List[Dict]:
    items = []
    for path in sorted(TRIAGE_DIR.glob("TRG-*.json"), reverse=True):
        with open(path, "r", encoding="utf-8") as f:
            items.append(json.load(f))
    return items


def triage_to_summary(t: Dict) -> Dict:
    result = t.get("result") or {}
    return {
        "id": t.get("id"),
        "title": t.get("title", ""),
        "status": t.get("status", "draft"),
        "risk_level": result.get("risk_level"),
        "ai_types": result.get("ai_types", []),
        "created_by": t.get("created_by", ""),
        "created_at": t.get("created_at", ""),
        "updated_at": t.get("updated_at", ""),
    }
