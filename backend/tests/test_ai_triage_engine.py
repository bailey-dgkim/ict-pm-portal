"""
AI Triage Engine 단위 테스트 - 5케이스 (HMC ICT PM 업무 맥락)
실행: cd backend && python -m pytest tests/test_ai_triage_engine.py -v
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from utils.ai_triage_engine import run_triage, calc_risk_level


# ── 케이스 1: 아키텍처 리뷰 문서 Q&A (RAG) ───────────────────────────────────
def test_case1_architecture_review_rag():
    """PM이 아키텍처 리뷰 문서/가이드라인을 질문하면 답변 → Low 리스크, RAG 권장"""
    answers = {
        "Q1": "개발자",
        "Q2": "텍스트",
        "Q3": "사내지식Q&A(RAG)",
        "Q4": "사내운영",
        "Q5": "속도",
        "Q6": "no",   # 참고용 답변, 자동 실행 아님
        "Q7": "no",
        "Q8": "no",
        "Q9": "no",
        "Q10": "no",
        "Q11": ["rag"],
        "Q12": "no",
        "Q13": "no",   # 사내 문서라 외부 클라우드 AI 사용 불가
        "Q14": "yes",
        "Q15": "yes",  # 기존 아키텍처 리뷰 Q&A 로그 활용 가능
        "Q16": "100000",
        "Q17": "5",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Low"
    assert "rag" in result["ai_types"]
    assert "RAG" in result["recommended_pattern"]
    assert any("출처 표기" in c for c in result["required_controls"])
    assert any("문서 범위" in c for c in result["required_controls"])
    assert "평가셋 200건" in result["eval_plan"]
    assert result["rule_version"] == "1.0"


# ── 케이스 2: 착수전 체크리스트 자동 점검 (LLM) ──────────────────────────────
def test_case2_checklist_auto_review_llm():
    """PM이 입력한 프로젝트 정보를 보고 체크리스트 누락 항목 초안 생성 → Medium 리스크"""
    answers = {
        "Q1": "운영자",
        "Q2": "텍스트",
        "Q3": "초안",
        "Q4": "사내운영",
        "Q5": "속도",
        "Q6": "no",   # PM이 최종 검토 후 확정, 자동 처리 아님
        "Q7": "no",
        "Q8": "yes",  # 잘못된 체크리스트 → 착수 승인 영향
        "Q9": "no",
        "Q10": "no",
        "Q11": ["llm"],
        "Q12": "no",
        "Q13": "no",
        "Q14": "yes",
        "Q15": "yes",  # 기존 체크리스트 작성 이력 활용 가능
        "Q16": "200000",
        "Q17": "10",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Medium"
    assert "llm" in result["ai_types"]
    assert any("금칙" in c for c in result["required_controls"])
    assert any("JSON 스키마" in c for c in result["required_controls"])
    assert "200건" in result["eval_plan"]


# ── 케이스 3: 투자심의 대상 여부 자동 판정 (분류 + 자동실행) ────────────────
def test_case3_investment_review_auto_classification_high_risk():
    """프로젝트 규모/비용 입력 시 심의 대상 자동 분류 후 결재선 자동 지정 → High 리스크"""
    answers = {
        "Q1": "운영자",
        "Q2": "숫자",
        "Q3": "분류",
        "Q4": "사내운영",
        "Q5": "속도",
        "Q6": "yes",  # 분류 결과가 결재선에 자동 반영
        "Q7": "yes",  # 심의 대상 오분류 → 예산 집행 오류
        "Q8": "yes",  # 결재 권한 직접 영향
        "Q9": "yes",  # 투자심의 규정 위반 가능
        "Q10": "no",
        "Q11": ["classification"],
        "Q12": "no",
        "Q13": "no",
        "Q14": "yes",
        "Q15": "yes",
        "Q16": "300000",
        "Q17": "3",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "High"
    assert "classification" in result["ai_types"]
    controls_text = " ".join(result["required_controls"])
    assert "휴먼 승인" in controls_text
    assert "감사로그" in controls_text
    assert "롤백 토글" in controls_text
    assert "에스컬레이션" in controls_text
    assert "서버측 권한검증" in controls_text
    assert "High" in result["prd_text"]


# ── 케이스 4: 개발지원요청서 정보 추출 (Extraction) ──────────────────────────
def test_case4_dev_request_field_extraction():
    """이메일/문서로 들어온 개발지원요청서에서 핵심 필드(프로젝트명/규모/일정) 자동 추출 → Low 리스크"""
    answers = {
        "Q1": "운영자",
        "Q2": "텍스트",
        "Q3": "추출",
        "Q4": "사내운영",
        "Q5": "속도",
        "Q6": "no",   # PM이 추출 결과 검토 후 입력
        "Q7": "no",
        "Q8": "no",
        "Q9": "no",
        "Q10": "no",
        "Q11": ["extraction"],
        "Q12": "no",
        "Q13": "no",
        "Q14": "yes",
        "Q15": "yes",  # 기존 요청서 이력 충분
        "Q16": "100000",
        "Q17": "3",
        "Q18": "yes",
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Low"
    assert "extraction" in result["ai_types"]
    assert "ML" in result["recommended_pattern"] or "XGBoost" in result["recommended_pattern"]
    assert "200건" in result["eval_plan"]


# ── 케이스 5: 프로젝트 리스크 이상 탐지 (Anomaly) ───────────────────────────
def test_case5_project_risk_anomaly_detection():
    """마일스톤 지연/예산 이탈 패턴 감지 후 PM에게 알림 → Medium 리스크 (개인정보 포함)"""
    answers = {
        "Q1": "운영자",
        "Q2": "숫자",
        "Q3": "탐지",
        "Q4": "모니터링",
        "Q5": "정확도",
        "Q6": "no",   # 알림만 발송, 자동 조치 아님
        "Q7": "no",
        "Q8": "no",
        "Q9": "no",
        "Q10": "yes",  # 담당자 정보(개인정보) 포함된 프로젝트 데이터
        "Q11": ["anomaly"],
        "Q12": "yes",  # PM 이름/연락처 포함
        "Q13": "no",
        "Q14": "yes",
        "Q15": "no",   # 이상 패턴 레이블 데이터 아직 없음
        "Q16": "150000",
        "Q17": "60",   # 배치성이라 지연 허용
        "Q18": "no",   # 롤백 토글 미준비
    }
    result = run_triage(answers)

    assert result["risk_level"] == "Medium"
    assert "anomaly" in result["ai_types"]
    assert any("PII 마스킹" in c for c in result["required_controls"])
    assert "200건 수집" in result["eval_plan"]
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
