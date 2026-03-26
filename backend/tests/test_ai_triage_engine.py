"""
AI Triage Engine 단위 테스트 - 5케이스
실행: cd backend && python -m pytest tests/test_ai_triage_engine.py -v
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from utils.ai_triage_engine import run_triage, calc_risk_level


# ── 케이스 1: 사내 지식 Q&A (RAG) ───────────────────────────────────────────
def test_case1_rag_internal_qa():
    """사내 문서 기반 Q&A → Low 리스크, RAG 권장"""
    answers = {
        "Q1": "운영자",
        "Q2": "텍스트",
        "Q3": "사내지식Q&A(RAG)",
        "Q4": "사내운영",
        "Q5": "CS감소",
        "Q6": "no",   # 자동 실행 아님
        "Q7": "no",
        "Q8": "no",
        "Q9": "no",
        "Q10": "no",
        "Q11": ["rag"],
        "Q12": "no",
        "Q13": "yes",
        "Q14": "yes",
        "Q15": "yes",
        "Q16": "200000",
        "Q17": "3",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Low"
    assert "rag" in result["ai_types"]
    assert "RAG" in result["recommended_pattern"]
    assert any("출처 표기" in c for c in result["required_controls"])
    assert "평가셋 200건" in result["eval_plan"]
    assert result["rule_version"] == "1.0"


# ── 케이스 2: 고객 응대 초안 생성 (LLM) ──────────────────────────────────────
def test_case2_llm_customer_draft():
    """고객 응대 초안 LLM → Medium 리스크 (자동실행 아님, 금전영향 있음)"""
    answers = {
        "Q1": "상담사",
        "Q2": "텍스트",
        "Q3": "초안",
        "Q4": "고객응대",
        "Q5": "속도",
        "Q6": "no",   # 담당자가 검토 후 발송
        "Q7": "yes",  # 잘못된 초안 → 고객 불만 → 금전 영향 가능
        "Q8": "no",
        "Q9": "no",
        "Q10": "no",
        "Q11": ["llm"],
        "Q12": "yes",  # 고객 개인정보 포함
        "Q13": "no",
        "Q14": "yes",
        "Q15": "yes",
        "Q16": "300000",
        "Q17": "5",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Medium"
    assert "llm" in result["ai_types"]
    assert any("PII 마스킹" in c for c in result["required_controls"])
    assert any("금칙" in c for c in result["required_controls"])
    # Medium 리스크라 JSON 스키마 강제 포함
    assert any("JSON 스키마" in c for c in result["required_controls"])


# ── 케이스 3: 환불 자동 처리 (LLM + Tool) ────────────────────────────────────
def test_case3_auto_refund_high_risk():
    """환불 자동 처리 → High 리스크 (자동실행 + 금전 + 권한 영향)"""
    answers = {
        "Q1": "운영자",
        "Q2": "텍스트",
        "Q3": "분류",
        "Q4": "고객응대",
        "Q5": "비용절감",
        "Q6": "yes",  # 자동 실행
        "Q7": "yes",  # 환불 → 금전 직접 영향
        "Q8": "yes",  # 권한 시스템 연동
        "Q9": "no",
        "Q10": "no",
        "Q11": ["llm", "classification"],
        "Q12": "yes",
        "Q13": "no",
        "Q14": "yes",
        "Q15": "yes",
        "Q16": "500000",
        "Q17": "2",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "High"
    assert "llm" in result["ai_types"]
    # High 리스크 필수 4항목 모두 존재
    controls_text = " ".join(result["required_controls"])
    assert "휴먼 승인" in controls_text
    assert "감사로그" in controls_text
    assert "롤백 토글" in controls_text
    assert "에스컬레이션" in controls_text
    # Tool 연동 통제
    assert "서버측 권한검증" in controls_text
    # PRD 등급 반영
    assert "High" in result["prd_text"]


# ── 케이스 4: 필드 추출 (Extraction) ─────────────────────────────────────────
def test_case4_field_extraction_low_risk():
    """계약서에서 필드 추출 → Low 리스크, ML 우선 검토"""
    answers = {
        "Q1": "개발자",
        "Q2": "텍스트",
        "Q3": "추출",
        "Q4": "사내운영",
        "Q5": "속도",
        "Q6": "no",
        "Q7": "no",
        "Q8": "no",
        "Q9": "no",
        "Q10": "no",
        "Q11": ["extraction"],
        "Q12": "no",
        "Q13": "yes",
        "Q14": "no",
        "Q15": "yes",
        "Q16": "100000",
        "Q17": "1",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Low"
    assert "extraction" in result["ai_types"]
    assert "ML" in result["recommended_pattern"] or "XGBoost" in result["recommended_pattern"]
    # 평가셋 있음
    assert "200건" in result["eval_plan"]


# ── 케이스 5: 이상 탐지 (Anomaly Detection) ──────────────────────────────────
def test_case5_anomaly_detection_medium_risk():
    """네트워크 이상 탐지 → Medium 리스크 (자동실행 아님, 보안 영향)"""
    answers = {
        "Q1": "개발자",
        "Q2": "로그",
        "Q3": "탐지",
        "Q4": "모니터링",
        "Q5": "정확도",
        "Q6": "no",   # 알림만 발송, 자동 차단 아님
        "Q7": "no",
        "Q8": "no",
        "Q9": "no",
        "Q10": "yes",  # 개인정보/보안 영향
        "Q11": ["anomaly"],
        "Q12": "yes",  # 로그에 개인정보 포함 가능
        "Q13": "no",
        "Q14": "yes",
        "Q15": "no",   # 평가셋 아직 없음
        "Q16": "150000",
        "Q17": "10",
        "Q18": "no",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Medium"
    assert "anomaly" in result["ai_types"]
    assert any("PII 마스킹" in c for c in result["required_controls"])
    # 평가셋 없음 → 수집 필요 안내
    assert "200건 수집" in result["eval_plan"]
    # 롤백 미준비 안내
    assert "롤백 토글 미준비" in result["ops_plan"]


# ── 리스크 등급 엣지케이스 ───────────────────────────────────────────────────
def test_risk_level_high_requires_both_auto_and_impact():
    """Q6=yes여도 Q7~Q10 모두 no면 High 아님"""
    answers = {
        "Q6": "yes",
        "Q7": "no", "Q8": "no", "Q9": "no", "Q10": "no",
    }
    level, _ = calc_risk_level(answers)
    assert level == "Low"


def test_risk_level_medium_q6_no_with_impact():
    """Q6=no + Q9=yes → Medium"""
    answers = {
        "Q6": "no",
        "Q7": "no", "Q8": "no", "Q9": "yes", "Q10": "no",
    }
    level, rationale = calc_risk_level(answers)
    assert level == "Medium"
    assert "법무/컴플라이언스" in rationale
