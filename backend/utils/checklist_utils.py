"""
체크리스트 진행률 계산 및 검증 유틸리티.
"""

from typing import Dict, Any, List, Optional
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from checklist_data import CHECKLIST_ITEMS, CATEGORY_INFO


def calculate_progress(answers: Dict[str, Any]) -> Dict:
    """
    체크리스트 답변으로 진행률 계산.
    Returns:
        {
            "categories": { cat_key: { label, icon, color, total, required, answered_required, progress } },
            "overall": 0-100
        }
    """
    # Build category stats
    cat_stats: Dict[str, Dict] = {}
    for cat_key, info in CATEGORY_INFO.items():
        cat_stats[cat_key] = {
            "label": info["label"],
            "icon": info["icon"],
            "color": info["color"],
            "order": info["order"],
            "total_items": 0,
            "required_items": 0,
            "answered_required": 0,
            "answered_optional": 0,
            "progress": 0,
        }

    for item in CHECKLIST_ITEMS:
        cat = item["category"]
        if cat not in cat_stats:
            continue
        cat_stats[cat]["total_items"] += 1
        if item.get("is_required"):
            cat_stats[cat]["required_items"] += 1
            ans = answers.get(item["id"], {})
            if isinstance(ans, dict) and ans.get("main") in ("yes", "no"):
                cat_stats[cat]["answered_required"] += 1

    # Calculate per-category progress
    for cat_key, stats in cat_stats.items():
        if stats["required_items"] > 0:
            stats["progress"] = round(stats["answered_required"] / stats["required_items"] * 100)
        else:
            stats["progress"] = 100  # No required items → 100%

    # Overall progress = average of all categories
    progresses = [s["progress"] for s in cat_stats.values()]
    overall = round(sum(progresses) / len(progresses)) if progresses else 0

    return {
        "categories": cat_stats,
        "overall": overall,
    }


def validate_required_items(answers: Dict[str, Any], category: Optional[str] = None) -> Dict:
    """
    필수 항목 중 미답변 항목 반환.
    """
    missing = []
    for item in CHECKLIST_ITEMS:
        if category and item["category"] != category:
            continue
        if not item.get("is_required"):
            continue
        ans = answers.get(item["id"], {})
        if not isinstance(ans, dict) or ans.get("main") not in ("yes", "no"):
            missing.append({
                "id": item["id"],
                "category": item["category"],
                "title": item["title"],
            })
    return {"missing": missing, "count": len(missing)}
