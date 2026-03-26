"""
ICT PM 업무 프로세스 체크리스트 데이터.
7개 카테고리, 74개 항목.
"""

CATEGORY_INFO = {
    "착수전": {"label": "착수 전", "icon": "📋", "color": "#6B4E9E", "order": 1},
    "착수": {"label": "착수", "icon": "🚀", "color": "#1F4E78", "order": 2},
    "분석설계": {"label": "분석·설계", "icon": "📐", "color": "#2471A3", "order": 3},
    "개발중": {"label": "개발 중", "icon": "💻", "color": "#117A65", "order": 4},
    "오픈전": {"label": "오픈 전", "icon": "🔍", "color": "#B7950B", "order": 5},
    "오픈후": {"label": "오픈 후", "icon": "✅", "color": "#27AE60", "order": 6},
    "상시": {"label": "상시 관리", "icon": "🔄", "color": "#6D4C41", "order": 7},
}

CHECKLIST_ITEMS = [
    # ── 착수전 (12개) ─────────────────────────────────────────────────────────
    {
        "id": "C01_01", "category": "착수전", "order": 1,
        "title": "개발지원요청서 검토",
        "question": "개발지원요청서를 검토하였습니까?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "when_yes": [
            {"id": "request_doc_link", "label": "개발요청서 링크/첨부", "type": "url", "required": False},
            {"id": "review_date", "label": "검토 완료일", "type": "date", "required": False},
        ],
        "when_no": "ICT 자체 발굴 프로젝트입니다.",
    },
    {
        "id": "C01_02", "category": "착수전", "order": 2,
        "title": "국가 핵심 기술 여부 판단",
        "question": "해당 프로젝트가 국가 핵심 기술에 해당합니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None,
        "when_yes_message": "외부에 데이터 저장 불가하며 인프라 검토시 반영 필요합니다. 필요할 경우 국가 핵심기술 사내 심의 위원회 심의에 상정해야 합니다.",
        "when_no": "해당사항이 없습니다.",
        "no_is_positive": True,
    },
    {
        "id": "C01_03", "category": "착수전", "order": 3,
        "title": "선별위원회 방향성 보고",
        "question": "선별위원회 방향성 보고를 완료하였습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": [
            {
                "id": "dev_direction", "label": "개발 방향성", "type": "select",
                "options": ["ICT 내재화 개발", "오토에버 내재화 개발", "전략적 협력사 개발", "협력사 개발 (구매심의)"],
                "option_descriptions": {
                    "ICT 내재화 개발": "ICT 에서 PM을 수행하고, ICT 개발 조직에서 개발을 담당합니다.",
                    "오토에버 내재화 개발": "ICT에서 PM을 수행하고, HAE 에서 DM(Development Manager) 을 수행하고, HAE 개발 조직에서 개발을 담당합니다.",
                    "전략적 협력사 개발": "ICT에서 PM을 수행하고, HAE 에서 DM(Development Manager) 을 수행하고, 전략적 협력사에서 개발을 담당합니다.",
                    "협력사 개발 (구매심의)": "ICT에서 PM을 수행하고, HAE 에서 DM(Development Manager) 을 수행하고, 구매심의에서 선정된 협력사에서 개발을 담당합니다.",
                },
                "required": True,
            },
        ],
        "when_no": None,
    },
    {
        "id": "C01_04", "category": "착수전", "order": 4,
        "title": "현업 요구사항 파악",
        "question": "현업이 개발 요건을 충분히 파악하였는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "when_yes": None,
        "when_yes_message": "추진계획 수립",
        "when_no": "추진계획 수립을 위한 사전기획 수행",
    },
    {
        "id": "C01_05", "category": "착수전", "order": 5,
        "title": "ICT 프로젝트 Progress 작성",
        "question": "ICT Progress 컨플루언스 페이지 생성 및 작성을 했는가?",
        "is_required": True, "tool": "Confluence", "owner": "PM", "collaborator": "",
        "when_yes": None,
        "when_yes_message": "앞으로도 진행상황 수시 업로드 바랍니다.",
        "when_no": "반드시 생성이 필요 합니다.",
    },
    {
        "id": "C01_06", "category": "착수전", "order": 6,
        "title": "아키텍처 리뷰 준비",
        "question": "아키텍처 리뷰 준비를 완료하였습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "인프라팀",
        "sub_questions": [
            {
                "id": "existing_system",
                "question": "기존 시스템이 존재합니까?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "svc_arch_understood", "label": "현 시스템의 서비스 아키텍처 구조를 파악하고 있습니까?", "type": "yes_no"},
                    {"id": "logic_arch_understood", "label": "현 시스템의 논리 아키텍처 구조를 파악하고 있습니까?", "type": "yes_no"},
                    {"id": "actor_understood", "label": "현 시스템의 액터가 누구인지 파악하고 있습니까?", "type": "yes_no"},
                    {"id": "usecase_written", "label": "현 시스템의 유스케이스를 작성할 수 있습니까?", "type": "yes_no"},
                ],
            },
            {
                "id": "new_arch_prepared",
                "question": "다음 아키텍처를 준비했습니까?",
                "type": "checklist",
                "items": [
                    {"id": "svc_arch", "label": "서비스 아키텍처"},
                    {"id": "logic_arch", "label": "논리 아키텍처 (3-Tier)"},
                    {"id": "actor", "label": "액터"},
                    {"id": "usecase", "label": "유스케이스"},
                ],
            },
        ],
        "when_yes": None,
        "when_no": None,
    },
    {
        "id": "C01_07", "category": "착수전", "order": 7,
        "title": "아키텍처 사전 검토",
        "question": "아키텍처 사전 검토를 완료하였습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "인프라팀",
        "sub_questions": [
            {
                "id": "template_completed",
                "question": "템플릿 작성을 완료하고 인프라 담당자의 피드백을 받았습니까?",
                "type": "yes_no",
                "when_yes_items": [
                    {
                        "id": "gmdm_registered",
                        "question": "GMDM 등록을 완료하였습니까?",
                        "type": "yes_no",
                        "when_yes_items": [
                            {
                                "id": "auth_review_completed",
                                "question": "인증/인가 검토요청을 완료하고 인프라 담당자의 피드백을 받았습니까?",
                                "type": "yes_no",
                            },
                        ],
                    },
                ],
            },
        ],
        "when_yes": None,
        "when_no": None,
    },
    {
        "id": "C01_08", "category": "착수전", "order": 8,
        "title": "hmg 시리즈 적용 검토",
        "question": "아키텍처 사전 검토 내용에 따라 hmg 시리즈 적용을 검토했습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None,
        "when_no": None,
    },
    {
        "id": "C01_09", "category": "착수전", "order": 9,
        "title": "ICT 주관 아키텍처 리뷰",
        "question": "프로젝트를 아키텍처 리뷰에 상정하여 피드백을 받았습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "인프라팀",
        "when_yes": None,
        "when_no": None,
    },
    {
        "id": "C01_10", "category": "착수전", "order": 10,
        "title": "개발규모 산정",
        "question": "개발규모 산정을 완료했습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "actions": [
            {"id": "goto_size_estimation", "label": "개발규모 산정하러 바로가기", "type": "button", "url": None},
        ],
        "when_yes": None,
        "when_no": None,
    },
    {
        "id": "C01_11", "category": "착수전", "order": 11,
        "title": "추진계획서 작성",
        "question": "아래 내용을 포함하여 추진계획서를 수립하였습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "팀장",
        "sub_questions": [
            {
                "id": "org_approval",
                "question": "상위 조직장에게 보고하여 프로젝트 승인을 받았습니까?",
                "type": "yes_no",
            },
        ],
        "when_yes": None,
        "when_no": None,
    },
    {
        "id": "C01_12", "category": "착수전", "order": 12,
        "title": "ICT 투자심의",
        "question": "아래 조건에 따라 ICT 투자심의 대상에 포함되시나요?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "총괄팀",
        "investment_review_checklist": {
            "심의_대상": [
                {"id": "ir_budget_over_10", "label": "총 투자금액이 10억 이상입니까?"},
                {"id": "ir_new_system", "label": "신규 시스템 구축 또는 전면 개편 건입니까?"},
                {"id": "ir_mid_long_term", "label": "중장기 정보화 추진 과제 프로젝트입니까?"},
                {"id": "ir_std_exception", "label": "표준화 예외 적용 항목이 포함된 프로젝트입니까?"},
                {"id": "ir_selection_committee", "label": "선별위원회 검토 결과 ICT 투자심의 상정이 필요한 프로젝트입니까?"},
                {"id": "ir_new_tech", "label": "최초 ICT 신기술 적용 투자입니까?"},
                {"id": "ir_global_ict", "label": "전사 투자심의 상정 해외법인 ICT 투자 건입니까?"},
            ],
            "서면심의_대상": [
                {"id": "iw_std_product", "label": "표준화 제품(HW/SW), 단독제품으로 단순 구매 및 EA계약 투자입니까?"},
                {"id": "iw_global_std", "label": "전사심의 대상 표준화/단독제품 HW/SW 단순 구매 건입니까?"},
                {"id": "iw_one_time", "label": "전사심의 미대상 건 중 일시적 투자 건입니까?"},
                {"id": "iw_global_ict_standalone", "label": "전사심의 상정 예정 해외법인 ICT영역 단독투자입니까?"},
                {"id": "iw_std_platform", "label": "표준플랫폼 수평전개, 단계별 적용, 전략적 의사결정에 따른 필수 투자로 이슈가 없는 경우입니까?"},
                {"id": "iw_urgent", "label": "프로젝트 추진 일정에 따른 긴급 투자 건 (ICT지원실장 의사결정)입니까?"},
            ],
            "심의_미대상": [
                {"id": "ie_corp_approved", "label": "사업부서 투자 중 ICT투자 포함하여 전사심의 승인 건입니까?"},
                {"id": "ie_pi_related", "label": "PI관련 투자, 신차투입, 공장신증설 등에 해당합니까?"},
                {"id": "ie_simple_repeat", "label": "전사심의 미대상 건으로 단순 반복 투자입니까?"},
                {"id": "ie_ea_contract", "label": "전사사용 S/W의 반복되는 EA계약 관련 투자입니까? (MS, 티베로, SAP S/W 등)"},
                {"id": "ie_mes_infra", "label": "MES/인프라 영역 통합 품의 투자입니까? (노후장비 교체, 단말추가, 단순 공사 등)"},
                {"id": "ie_yearly_repeat", "label": "매년 반복되는 시스템 개발/운영인력(단독업체) 투입 프로젝트입니까?"},
            ],
            "전사심의_기준": {
                "현대": "투자금액 50억 이상",
                "기아": "투자금액 20억 이상",
            },
        },
        "when_yes": [
            {"id": "investment_amount", "label": "총 투자 금액 (억원)", "type": "number", "required": False},
            {
                "id": "review_type", "label": "투자심의 유형", "type": "select",
                "options": ["ICT 투자심의 (정기)", "ICT 투자심의 (서면)", "전사 투자심의 (현대/기아)", "심의 미대상"],
                "required": False,
            },
            {"id": "review_result_date", "label": "심의 완료일", "type": "date", "required": False},
        ],
        "when_no": None,
    },

    # ── 착수 (16개) ──────────────────────────────────────────────────────────
    {
        "id": "C02_01", "category": "착수", "order": 1,
        "title": "킥오프 미팅 실시",
        "question": "프로젝트 킥오프 미팅을 실시했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "전체 팀원",
        "when_yes": [
            {"id": "kickoff_date", "label": "킥오프 미팅 일자", "type": "date", "required": False},
            {"id": "kickoff_minutes_link", "label": "회의록 링크", "type": "url", "required": False},
        ],
        "when_no": "킥오프 미팅 없이 시작하면 팀원들의 목표 이해가 달라질 수 있습니다.",
    },
    {
        "id": "C02_02", "category": "착수", "order": 2,
        "title": "프로젝트 방 개설 (두레이)",
        "question": "두레이에 프로젝트 전용 방을 개설했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": [
            {"id": "dooray_project_id", "label": "두레이 프로젝트 ID/링크", "type": "url", "required": False},
        ],
        "when_no": "두레이 방 없이는 협업 이력 관리가 어렵습니다.",
    },
    {
        "id": "C02_03", "category": "착수", "order": 3,
        "title": "프로젝트 팀원 구성",
        "question": "프로젝트 팀원(PM, 개발, QA, 현업 담당자)을 확정했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": [
            {"id": "team_members", "label": "팀원 명단", "type": "text", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C02_04", "category": "착수", "order": 4,
        "title": "R&R 정의",
        "question": "팀원별 역할과 책임(R&R)을 정의하고 공유했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": [
            {"id": "rr_doc_link", "label": "R&R 문서 링크", "type": "url", "required": False},
        ],
        "when_no": "R&R 미정의 시 업무 혼선과 공백이 발생합니다.",
    },
    {
        "id": "C02_05", "category": "착수", "order": 5,
        "title": "협력사 인원 투입 계획",
        "question": "협력사 인원 투입 계획을 수립했는가?",
        "is_required": False, "tool": "CPM 시스템", "owner": "PM", "collaborator": "협력사 PM",
        "when_yes": [
            {"id": "vendor_headcount", "label": "협력사 투입 인원 수", "type": "number", "required": False},
            {"id": "vendor_start_date", "label": "투입 시작일", "type": "date", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C02_06", "category": "착수", "order": 6,
        "title": "협력사 인원 온보딩 완료",
        "question": "투입 협력사 인원의 HKIM/출입증/SRMS 등록을 완료했는가?",
        "is_required": False, "tool": "CPM 시스템", "owner": "PM", "collaborator": "인사팀",
        "when_yes": [
            {"id": "onboarding_count", "label": "온보딩 완료 인원 수", "type": "number", "required": False},
        ],
        "when_no": "미등록 협력사 인원은 사무실 출입 및 시스템 접근이 불가합니다.",
    },
    {
        "id": "C02_07", "category": "착수", "order": 7,
        "title": "개발 환경 구성",
        "question": "개발 서버/PC 등 개발 환경을 구성했는가?",
        "is_required": True, "tool": "내부시스템", "owner": "PM", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "dev_env_url", "label": "개발 환경 접속 URL", "type": "url", "required": False},
        ],
        "when_no": "개발 환경 없이는 개발 착수가 불가합니다.",
    },
    {
        "id": "C02_08", "category": "착수", "order": 8,
        "title": "소스 코드 저장소 생성",
        "question": "Git 저장소(GitLab 등)를 생성하고 팀원 권한을 부여했는가?",
        "is_required": True, "tool": "GitLab", "owner": "PM", "collaborator": "팀원",
        "when_yes": [
            {"id": "repo_url", "label": "저장소 URL", "type": "url", "required": False},
        ],
        "when_no": "소스 관리 없이 개발하면 버전 충돌 및 코드 유실 위험이 있습니다.",
    },
    {
        "id": "C02_09", "category": "착수", "order": 9,
        "title": "개발 표준 공유",
        "question": "코딩 표준, 커밋 메시지 규칙 등 개발 표준을 팀에 공유했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "개발팀",
        "when_yes": [
            {"id": "dev_standard_link", "label": "개발 표준 문서 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C02_10", "category": "착수", "order": 10,
        "title": "CI/CD 파이프라인 구성",
        "question": "CI/CD 파이프라인(자동 빌드/배포)을 구성했는가?",
        "is_required": False, "tool": "GitLab CI", "owner": "개발팀", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "cicd_pipeline_url", "label": "CI/CD 파이프라인 URL", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C02_11", "category": "착수", "order": 11,
        "title": "WBS 작성",
        "question": "상세 WBS(작업 분류 체계)를 작성하고 팀에 배포했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": [
            {"id": "wbs_link", "label": "WBS 문서 링크", "type": "url", "required": False},
        ],
        "when_no": "WBS 없이는 개별 작업의 진척을 추적하기 어렵습니다.",
    },
    {
        "id": "C02_12", "category": "착수", "order": 12,
        "title": "주간 보고 체계 수립",
        "question": "현업 및 경영진 대상 주간 보고 체계를 수립했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "when_yes": [
            {"id": "report_cycle", "label": "보고 주기", "type": "select",
             "options": ["매주", "격주", "월 1회"], "required": False},
            {"id": "report_day", "label": "보고 요일/일자", "type": "text", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C02_13", "category": "착수", "order": 13,
        "title": "리스크 관리 계획 수립",
        "question": "리스크 식별 및 대응 계획을 수립했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": [
            {"id": "risk_doc_link", "label": "리스크 관리 문서 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C02_14", "category": "착수", "order": 14,
        "title": "이슈 관리 프로세스 공유",
        "question": "이슈 등록/해결 프로세스를 팀에 공유했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "개발팀",
        "when_yes": [
            {"id": "issue_process_link", "label": "이슈 관리 프로세스 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C02_15", "category": "착수", "order": 15,
        "title": "테스트 계획 수립",
        "question": "단위/통합/사용자 인수 테스트(UAT) 계획을 수립했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "QA",
        "when_yes": [
            {"id": "test_plan_link", "label": "테스트 계획 문서 링크", "type": "url", "required": False},
        ],
        "when_no": "테스트 계획 없이 개발하면 품질 이슈가 오픈 직전에 발견될 수 있습니다.",
    },
    {
        "id": "C02_16", "category": "착수", "order": 16,
        "title": "비상 연락망 구성",
        "question": "주요 이해관계자 및 팀원 비상 연락망을 구성했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": [
            {"id": "contact_list_link", "label": "연락망 문서 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },

    # ── 분석설계 (11개) ───────────────────────────────────────────────────────
    {
        "id": "C03_01", "category": "분석설계", "order": 1,
        "title": "요구사항 정의서 작성",
        "question": "요구사항 정의서(RD)를 작성하고 현업 승인을 받았는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/BA", "collaborator": "현업",
        "when_yes": [
            {"id": "rd_link", "label": "요구사항 정의서 링크", "type": "url", "required": False},
            {"id": "rd_approval_date", "label": "현업 승인일", "type": "date", "required": False},
        ],
        "when_no": "요구사항 정의 없이 설계하면 이후 대규모 변경이 발생합니다.",
    },
    {
        "id": "C03_02", "category": "분석설계", "order": 2,
        "title": "시스템 아키텍처 설계",
        "question": "전체 시스템 아키텍처(N-Tier, MSA 등)를 설계했는가?",
        "is_required": True, "tool": "두레이", "owner": "아키텍트/PM", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "arch_doc_link", "label": "아키텍처 설계 문서 링크", "type": "url", "required": False},
            {"id": "arch_type", "label": "아키텍처 유형", "type": "select",
             "options": ["모놀리식", "N-Tier", "MSA", "서버리스", "기타"], "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C03_03", "category": "분석설계", "order": 3,
        "title": "화면 설계(UI/UX) 완료",
        "question": "화면 설계서(와이어프레임, 프로토타입)를 작성하고 현업 확인을 받았는가?",
        "is_required": True, "tool": "Figma/두레이", "owner": "기획/PM", "collaborator": "현업",
        "when_yes": [
            {"id": "ui_design_link", "label": "화면 설계 링크", "type": "url", "required": False},
            {"id": "ui_approval_date", "label": "현업 확인일", "type": "date", "required": False},
        ],
        "when_no": "화면 설계 없이 개발 시 UI 변경으로 인한 재작업이 많아집니다.",
    },
    {
        "id": "C03_04", "category": "분석설계", "order": 4,
        "title": "DB 설계",
        "question": "데이터베이스 설계(ERD, 테이블 정의서)를 완료했는가?",
        "is_required": True, "tool": "ERD Tool/두레이", "owner": "DBA/개발팀", "collaborator": "DBA",
        "when_yes": [
            {"id": "erd_link", "label": "ERD/테이블 정의서 링크", "type": "url", "required": False},
        ],
        "when_no": "DB 설계 없이 개발하면 데이터 정합성 문제가 발생합니다.",
    },
    {
        "id": "C03_05", "category": "분석설계", "order": 5,
        "title": "API 설계",
        "question": "API 명세서(REST/GraphQL 등)를 작성했는가?",
        "is_required": True, "tool": "Swagger/두레이", "owner": "개발팀", "collaborator": "",
        "when_yes": [
            {"id": "api_doc_link", "label": "API 문서 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C03_06", "category": "분석설계", "order": 6,
        "title": "인터페이스 설계",
        "question": "외부 시스템 연계 인터페이스 설계를 완료했는가?",
        "is_required": False, "tool": "두레이", "owner": "개발팀", "collaborator": "연계 시스템 담당",
        "when_yes": [
            {"id": "interface_doc_link", "label": "인터페이스 설계 문서 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C03_07", "category": "분석설계", "order": 7,
        "title": "보안 설계 검토",
        "question": "보안 요구사항(인증, 암호화, 접근제어)을 설계에 반영했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/개발팀", "collaborator": "보안팀",
        "when_yes": [
            {"id": "security_review_link", "label": "보안 설계 검토 결과 링크", "type": "url", "required": False},
        ],
        "when_no": "보안 설계 미반영 시 개인정보 유출 등 심각한 문제가 발생할 수 있습니다.",
    },
    {
        "id": "C03_08", "category": "분석설계", "order": 8,
        "title": "설계 리뷰 실시",
        "question": "아키텍처/설계 리뷰(Design Review)를 팀 내에서 실시했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "개발팀",
        "when_yes": [
            {"id": "design_review_date", "label": "설계 리뷰 일자", "type": "date", "required": False},
            {"id": "design_review_minutes", "label": "리뷰 회의록 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C03_09", "category": "분석설계", "order": 9,
        "title": "현업 설계 승인",
        "question": "화면설계, DB설계 등 주요 설계를 현업에게 최종 승인받았는가?",
        "is_required": True, "tool": "내부결재시스템", "owner": "PM", "collaborator": "현업 팀장",
        "when_yes": [
            {"id": "design_approval_date", "label": "현업 설계 승인일", "type": "date", "required": False},
        ],
        "when_no": "현업 승인 없이 개발 착수 시 이후 대규모 변경 요청 가능성이 높습니다.",
    },
    {
        "id": "C03_10", "category": "분석설계", "order": 10,
        "title": "개인정보 처리 방침 검토",
        "question": "개인정보를 수집·처리하는 경우 개인정보 처리방침 반영을 검토했는가?",
        "is_required": False, "tool": "", "owner": "PM", "collaborator": "법무팀/보안팀",
        "when_yes": [
            {"id": "privacy_review_result", "label": "검토 결과", "type": "select",
             "options": ["처리방침 반영 완료", "처리방침 반영 불필요", "추가 검토 필요"], "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C03_11", "category": "분석설계", "order": 11,
        "title": "성능 요구사항 정의",
        "question": "응답시간, 동시접속 수 등 성능 요구사항을 정의했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM/개발팀", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "performance_req", "label": "성능 요구사항 내용", "type": "text", "required": False},
        ],
        "when_no": None,
    },

    # ── 개발중 (8개) ──────────────────────────────────────────────────────────
    {
        "id": "C04_01", "category": "개발중", "order": 1,
        "title": "주간 진척 보고",
        "question": "이번 주 개발 진척을 현업 및 팀장에게 보고했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "현업/팀장",
        "when_yes": [
            {"id": "progress_report_link", "label": "이번 주 진척 보고 링크", "type": "url", "required": False},
        ],
        "when_no": "주간 보고 누락 시 이해관계자들의 불안감이 높아집니다.",
    },
    {
        "id": "C04_02", "category": "개발중", "order": 2,
        "title": "코드 리뷰 실시",
        "question": "개발 중 정기적인 코드 리뷰를 실시하고 있는가?",
        "is_required": True, "tool": "GitLab", "owner": "개발팀", "collaborator": "",
        "when_yes": [
            {"id": "code_review_cycle", "label": "코드 리뷰 주기", "type": "select",
             "options": ["PR 단위", "매일", "매주", "스프린트 종료 시"], "required": False},
        ],
        "when_no": "코드 리뷰 없이는 품질 저하 및 기술 부채 축적 위험이 있습니다.",
    },
    {
        "id": "C04_03", "category": "개발중", "order": 3,
        "title": "단위 테스트 작성",
        "question": "주요 기능에 대한 단위 테스트를 작성했는가?",
        "is_required": True, "tool": "JUnit/Jest 등", "owner": "개발팀", "collaborator": "",
        "when_yes": [
            {"id": "unit_test_coverage", "label": "테스트 커버리지(%)", "type": "number", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_04", "category": "개발중", "order": 4,
        "title": "이슈 관리 현황 점검",
        "question": "현재 오픈 이슈를 점검하고 우선순위를 조정했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": [
            {"id": "open_issue_count", "label": "현재 오픈 이슈 수", "type": "number", "required": False},
            {"id": "critical_issue_count", "label": "Critical 이슈 수", "type": "number", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_05", "category": "개발중", "order": 5,
        "title": "요구사항 변경 관리",
        "question": "요구사항 변경(CR)이 발생한 경우 공식 절차를 통해 처리했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "when_yes": [
            {"id": "cr_count", "label": "처리된 CR 수", "type": "number", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_06", "category": "개발중", "order": 6,
        "title": "보안 취약점 점검",
        "question": "개발 중 정기적인 보안 취약점 점검(SAST 등)을 실시했는가?",
        "is_required": False, "tool": "보안 스캐너", "owner": "개발팀", "collaborator": "보안팀",
        "when_yes": [
            {"id": "security_scan_result", "label": "최근 점검 결과", "type": "select",
             "options": ["이슈 없음", "Low 이슈 있음", "Medium 이슈 있음", "High 이슈 있음"], "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_07", "category": "개발중", "order": 7,
        "title": "중간 현업 시연",
        "question": "개발 중 중간 시연을 현업에게 실시했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "when_yes": [
            {"id": "demo_date", "label": "시연 일자", "type": "date", "required": False},
            {"id": "demo_feedback", "label": "현업 피드백 요약", "type": "text", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_08", "category": "개발중", "order": 8,
        "title": "개발 완료 체크",
        "question": "개발이 완료되어 테스트 환경에 배포했는가?",
        "is_required": True, "tool": "GitLab CI", "owner": "개발팀", "collaborator": "PM",
        "when_yes": [
            {"id": "dev_complete_date", "label": "개발 완료일", "type": "date", "required": False},
            {"id": "test_env_url", "label": "테스트 환경 URL", "type": "url", "required": False},
        ],
        "when_no": "개발 미완료 시 오픈전 체크리스트로 넘어갈 수 없습니다.",
    },

    # ── 오픈전 (17개) ─────────────────────────────────────────────────────────
    {
        "id": "C05_01", "category": "오픈전", "order": 1,
        "title": "통합 테스트 완료",
        "question": "통합 테스트(Integration Test)를 완료했는가?",
        "is_required": True, "tool": "테스트 도구", "owner": "QA/개발팀", "collaborator": "PM",
        "when_yes": [
            {"id": "integration_test_result", "label": "테스트 결과 링크", "type": "url", "required": False},
            {"id": "pass_rate", "label": "테스트 통과율(%)", "type": "number", "required": False},
        ],
        "when_no": "통합 테스트 미완료 시 오픈 후 심각한 장애가 발생할 수 있습니다.",
    },
    {
        "id": "C05_02", "category": "오픈전", "order": 2,
        "title": "UAT (사용자 인수 테스트) 완료",
        "question": "현업 담당자가 사용자 인수 테스트(UAT)를 완료했는가?",
        "is_required": True, "tool": "두레이", "owner": "현업", "collaborator": "PM/QA",
        "when_yes": [
            {"id": "uat_result_link", "label": "UAT 결과 링크", "type": "url", "required": False},
            {"id": "uat_sign_off_date", "label": "UAT 승인일", "type": "date", "required": False},
        ],
        "when_no": "UAT 미완료 시 현업 오픈 승인을 받을 수 없습니다.",
    },
    {
        "id": "C05_03", "category": "오픈전", "order": 3,
        "title": "성능 테스트 완료",
        "question": "부하 테스트(Load Test) 등 성능 테스트를 완료했는가?",
        "is_required": False, "tool": "JMeter/Locust", "owner": "개발팀", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "performance_test_result", "label": "성능 테스트 결과 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C05_04", "category": "오픈전", "order": 4,
        "title": "보안 취약점 점검 (오픈전)",
        "question": "오픈 전 최종 보안 취약점 점검(DAST/모의해킹 등)을 완료했는가?",
        "is_required": True, "tool": "보안 도구", "owner": "보안팀", "collaborator": "PM",
        "when_yes": [
            {"id": "final_security_result", "label": "최종 보안 점검 결과 링크", "type": "url", "required": False},
            {"id": "security_issues_resolved", "label": "식별된 보안 이슈 모두 해결", "type": "yes_no", "required": True},
        ],
        "when_no": "보안 취약점 미해결 시 오픈이 지연될 수 있습니다.",
    },
    {
        "id": "C05_05", "category": "오픈전", "order": 5,
        "title": "운영 서버 준비",
        "question": "운영 서버가 준비되고 배포 환경이 구성되었는가?",
        "is_required": True, "tool": "내부시스템", "owner": "인프라팀", "collaborator": "PM",
        "when_yes": [
            {"id": "prod_server_spec", "label": "운영 서버 사양/구성", "type": "text", "required": False},
        ],
        "when_no": "운영 서버 미준비 시 오픈이 불가합니다.",
    },
    {
        "id": "C05_06", "category": "오픈전", "order": 6,
        "title": "데이터 마이그레이션 완료",
        "question": "기존 데이터를 신규 시스템으로 마이그레이션했는가?",
        "is_required": False, "tool": "ETL 도구", "owner": "DBA/개발팀", "collaborator": "현업",
        "when_yes": [
            {"id": "migration_result", "label": "마이그레이션 결과 링크", "type": "url", "required": False},
            {"id": "migrated_records", "label": "마이그레이션 건수", "type": "number", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C05_07", "category": "오픈전", "order": 7,
        "title": "운영자 교육 실시",
        "question": "시스템 운영자 및 현업 담당자 대상 교육을 실시했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "when_yes": [
            {"id": "training_date", "label": "교육 실시일", "type": "date", "required": False},
            {"id": "training_attendees", "label": "교육 참석자 수", "type": "number", "required": False},
        ],
        "when_no": "교육 미실시 시 오픈 후 운영 혼란이 발생합니다.",
    },
    {
        "id": "C05_08", "category": "오픈전", "order": 8,
        "title": "사용자 매뉴얼 작성",
        "question": "사용자 매뉴얼(운영 가이드)을 작성하고 배포했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/기획", "collaborator": "현업",
        "when_yes": [
            {"id": "manual_link", "label": "매뉴얼 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C05_09", "category": "오픈전", "order": 9,
        "title": "롤백 계획 수립",
        "question": "오픈 실패 시 롤백(Rollback) 계획을 수립했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/인프라팀", "collaborator": "",
        "when_yes": [
            {"id": "rollback_plan_link", "label": "롤백 계획 문서 링크", "type": "url", "required": False},
        ],
        "when_no": "롤백 계획 없이 오픈 시 장애 발생 시 복구에 많은 시간이 소요됩니다.",
    },
    {
        "id": "C05_10", "category": "오픈전", "order": 10,
        "title": "오픈 시나리오 작성",
        "question": "오픈 당일 작업 순서 및 담당자를 정의한 오픈 시나리오를 작성했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "인프라팀/개발팀",
        "when_yes": [
            {"id": "open_scenario_link", "label": "오픈 시나리오 문서 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C05_11", "category": "오픈전", "order": 11,
        "title": "현업 오픈 최종 승인",
        "question": "현업 담당자(팀장 이상)로부터 오픈 최종 승인을 받았는가?",
        "is_required": True, "tool": "내부결재시스템", "owner": "PM", "collaborator": "현업 팀장",
        "when_yes": [
            {"id": "final_approval_date", "label": "최종 승인일", "type": "date", "required": False},
            {"id": "final_approver", "label": "승인자", "type": "text", "required": False},
        ],
        "when_no": "현업 최종 승인 없이는 오픈이 불가합니다.",
    },
    {
        "id": "C05_12", "category": "오픈전", "order": 12,
        "title": "ICT 내부 오픈 승인",
        "question": "ICT 팀장/센터장으로부터 오픈 승인을 받았는가?",
        "is_required": True, "tool": "내부결재시스템", "owner": "PM", "collaborator": "팀장/센터장",
        "when_yes": [
            {"id": "ict_final_approval_date", "label": "ICT 오픈 승인일", "type": "date", "required": False},
        ],
        "when_no": "ICT 내부 승인 없이는 오픈이 불가합니다.",
    },
    {
        "id": "C05_13", "category": "오픈전", "order": 13,
        "title": "모니터링 체계 구성",
        "question": "오픈 후 모니터링 대시보드 및 알람 체계를 구성했는가?",
        "is_required": True, "tool": "모니터링 도구", "owner": "인프라팀", "collaborator": "PM",
        "when_yes": [
            {"id": "monitoring_url", "label": "모니터링 URL", "type": "url", "required": False},
        ],
        "when_no": "모니터링 없이 오픈하면 장애 조기 감지가 불가합니다.",
    },
    {
        "id": "C05_14", "category": "오픈전", "order": 14,
        "title": "장애 대응 프로세스 공유",
        "question": "장애 발생 시 대응 프로세스 및 연락망을 팀에 공유했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "incident_process_link", "label": "장애 대응 프로세스 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C05_15", "category": "오픈전", "order": 15,
        "title": "백업 체계 확인",
        "question": "DB 및 파일 백업 체계가 설정되어 정상 작동하는지 확인했는가?",
        "is_required": True, "tool": "내부시스템", "owner": "인프라팀/DBA", "collaborator": "PM",
        "when_yes": [
            {"id": "backup_cycle", "label": "백업 주기", "type": "select",
             "options": ["실시간", "1시간", "1일", "1주일"], "required": False},
        ],
        "when_no": "백업 체계 미설정 시 데이터 유실 위험이 있습니다.",
    },
    {
        "id": "C05_16", "category": "오픈전", "order": 16,
        "title": "법적 고지 검토",
        "question": "개인정보 처리방침, 이용약관 등 법적 고지 사항이 시스템에 반영되었는가?",
        "is_required": False, "tool": "", "owner": "법무팀", "collaborator": "PM",
        "when_yes": None,
        "when_no": None,
    },
    {
        "id": "C05_17", "category": "오픈전", "order": 17,
        "title": "최종 체크리스트 검토",
        "question": "전체 오픈 전 체크리스트를 최종 검토하고 준비가 완료되었는가?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "전체 팀원",
        "when_yes": [
            {"id": "final_checklist_completed", "label": "최종 체크리스트 완료 확인", "type": "yes_no", "required": True},
        ],
        "when_no": "모든 오픈 전 항목이 완료되어야 오픈할 수 있습니다.",
    },

    # ── 오픈후 (5개) ──────────────────────────────────────────────────────────
    {
        "id": "C06_01", "category": "오픈후", "order": 1,
        "title": "오픈 후 모니터링 (1주일)",
        "question": "오픈 후 1주일간 집중 모니터링을 실시했는가?",
        "is_required": True, "tool": "모니터링 도구", "owner": "PM/인프라팀", "collaborator": "",
        "when_yes": [
            {"id": "monitoring_report_link", "label": "모니터링 보고서 링크", "type": "url", "required": False},
            {"id": "major_issues", "label": "주요 이슈 발생 여부", "type": "yes_no", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C06_02", "category": "오픈후", "order": 2,
        "title": "사용자 피드백 수집",
        "question": "오픈 후 사용자 피드백을 수집하고 개선 사항을 도출했는가?",
        "is_required": True, "tool": "두레이/설문", "owner": "PM", "collaborator": "현업",
        "when_yes": [
            {"id": "feedback_summary", "label": "피드백 요약", "type": "text", "required": False},
            {"id": "improvement_items", "label": "개선 항목 수", "type": "number", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C06_03", "category": "오픈후", "order": 3,
        "title": "하자 보수 기간 운영",
        "question": "하자 보수 기간(보통 1~3개월) 동안 이슈 대응 체계를 운영하고 있는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "개발팀",
        "when_yes": [
            {"id": "warranty_end_date", "label": "하자 보수 종료일", "type": "date", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C06_04", "category": "오픈후", "order": 4,
        "title": "프로젝트 완료 보고",
        "question": "경영진 및 현업 대상 프로젝트 완료 보고를 실시했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "팀장",
        "when_yes": [
            {"id": "close_report_link", "label": "완료 보고서 링크", "type": "url", "required": False},
            {"id": "close_report_date", "label": "완료 보고일", "type": "date", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C06_05", "category": "오픈후", "order": 5,
        "title": "회고(Retrospective) 실시",
        "question": "프로젝트 팀 내 회고 미팅을 실시하고 교훈(Lessons Learned)을 정리했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM", "collaborator": "팀원 전체",
        "when_yes": [
            {"id": "retro_doc_link", "label": "회고 문서 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },

    # ── 상시 (5개) ────────────────────────────────────────────────────────────
    {
        "id": "C07_01", "category": "상시", "order": 1,
        "title": "정기 보안 점검",
        "question": "분기별 정기 보안 점검을 실시하고 있는가?",
        "is_required": True, "tool": "보안 도구", "owner": "보안팀", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "last_security_check_date", "label": "최근 보안 점검일", "type": "date", "required": False},
            {"id": "next_security_check_date", "label": "다음 보안 점검 예정일", "type": "date", "required": False},
        ],
        "when_no": "정기 보안 점검 미실시 시 보안 취약점이 누적됩니다.",
    },
    {
        "id": "C07_02", "category": "상시", "order": 2,
        "title": "백업 정상 작동 확인",
        "question": "백업이 정상적으로 실행되는지 주기적으로 확인하는가?",
        "is_required": True, "tool": "내부시스템", "owner": "인프라팀", "collaborator": "",
        "when_yes": [
            {"id": "backup_check_cycle", "label": "백업 확인 주기", "type": "select",
             "options": ["매일", "매주", "매월"], "required": False},
            {"id": "last_restore_test_date", "label": "최근 복구 테스트일", "type": "date", "required": False},
        ],
        "when_no": "백업 미확인 시 데이터 유실 위험이 있습니다.",
    },
    {
        "id": "C07_03", "category": "상시", "order": 3,
        "title": "협력사 인원 현황 관리",
        "question": "투입 협력사 인원의 현황(신규/퇴소/교체)을 최신으로 관리하고 있는가?",
        "is_required": True, "tool": "CPM 시스템", "owner": "PM", "collaborator": "인사팀",
        "when_yes": [
            {"id": "current_vendor_count", "label": "현재 투입 협력사 인원 수", "type": "number", "required": False},
        ],
        "when_no": "협력사 인원 현황 미관리 시 보안 및 접근권한 이슈가 발생합니다.",
    },
    {
        "id": "C07_04", "category": "상시", "order": 4,
        "title": "시스템 사용량 모니터링",
        "question": "서버 자원(CPU/메모리/디스크) 사용량을 주기적으로 모니터링하는가?",
        "is_required": False, "tool": "모니터링 도구", "owner": "인프라팀", "collaborator": "",
        "when_yes": [
            {"id": "monitoring_tool", "label": "사용 모니터링 도구", "type": "text", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C07_05", "category": "상시", "order": 5,
        "title": "장애 이력 관리",
        "question": "장애 발생 이력 및 조치 내용을 기록하고 재발 방지 대책을 수립하는가?",
        "is_required": False, "tool": "두레이", "owner": "PM/인프라팀", "collaborator": "",
        "when_yes": [
            {"id": "incident_log_link", "label": "장애 이력 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
]
