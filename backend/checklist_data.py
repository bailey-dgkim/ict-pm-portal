"""
ICT PM 업무 프로세스 체크리스트 데이터.
7개 카테고리, 75개 항목.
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

    # ── 착수 (17개) ──────────────────────────────────────────────────────────
    {
        "id": "C02_01", "category": "착수", "order": 1,
        "title": "ITSM 사업계획 등록",
        "question": "ITSM에 사업계획을 등록했습니까?",
        "is_required": True, "tool": "ITSM", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_02", "category": "착수", "order": 2,
        "title": "예산번호 채번 요청",
        "question": "예산번호 채번을 요청했습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_03", "category": "착수", "order": 3,
        "title": "SAMS 보안점검",
        "question": "SAMS 보안점검을 완료했습니까?",
        "is_required": True, "tool": "SAMS", "owner": "PM", "collaborator": "보안팀",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_04", "category": "착수", "order": 4,
        "title": "구매심의 해당 여부",
        "question": "해당 프로젝트가 구매심의 대상에 해당합니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "구매팀",
        "sub_questions": [
            {
                "id": "procurement_steps",
                "question": "다음 단계를 순서대로 완료했습니까?",
                "type": "checklist",
                "items": [
                    {"id": "rfp_report",              "label": "업체 선정방안 (RFP, 평가표 포함) 작성 및 보고"},
                    {"id": "proposal_presentation",   "label": "제안 설명회 및 제안발표회 진행"},
                    {"id": "vendor_selection_report", "label": "업체선정 결과 보고"},
                    {"id": "procurement_request",     "label": "구매심의 요청"},
                ],
            },
        ],
        "when_yes": None,
        "when_no": "구매심의 대상이 아닙니다. 기술 협상 단계로 진행하세요.",
    },
    {
        "id": "C02_05", "category": "착수", "order": 5,
        "title": "기술 협상 및 가격협상",
        "question": "기술 협상 및 가격협상을 완료했습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_06", "category": "착수", "order": 6,
        "title": "업체선정 결과 보고",
        "question": "업체선정 결과를 보고했습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_07", "category": "착수", "order": 7,
        "title": "구매심의 해당 여부 (10억 기준)",
        "question": "업체 선정 금액이 10억 이상입니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "총괄팀",
        "when_yes": None,
        "when_yes_message": "구매심의 프로세스를 진행해야 합니다.",
        "when_no": "10억 미만입니다. 집행품의 단계로 진행하세요.",
    },
    {
        "id": "C02_08", "category": "착수", "order": 8,
        "title": "집행품의",
        "question": "집행품의를 완료했습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_09", "category": "착수", "order": 9,
        "title": "ICT 업무지원팀 소통",
        "question": "ICT 업무지원팀과 소통했습니까?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "ICT 업무지원팀",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_10", "category": "착수", "order": 10,
        "title": "선투입 필요 여부",
        "question": "선투입이 필요합니까?",
        "is_required": False, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None,
        "when_yes_message": "선투입 보고가 필수입니다. 반드시 보고 후 진행하세요.",
        "when_no": "선투입이 불필요하면 생략 가능합니다.",
    },
    {
        "id": "C02_11", "category": "착수", "order": 11,
        "title": "프로젝트 룸 확보",
        "question": "프로젝트 룸을 확보했습니까?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "ICT 업무지원팀",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_12", "category": "착수", "order": 12,
        "title": "프로젝트 협업 툴 신청",
        "question": "프로젝트 협업 툴 신청을 완료했습니까?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_13", "category": "착수", "order": 13,
        "title": "상세 일정 수립 (WBS)",
        "question": "상세 일정(WBS)을 수립했습니까?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_14", "category": "착수", "order": 14,
        "title": "협력사 계정 생성",
        "question": "협력사 인원의 계정 생성을 완료했습니까?",
        "is_required": False, "tool": "", "owner": "PM", "collaborator": "ICT 업무지원팀",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_15", "category": "착수", "order": 15,
        "title": "프로젝트룸 출입권한 부여",
        "question": "협력사 인원에게 프로젝트룸 출입권한을 부여했습니까?",
        "is_required": False, "tool": "", "owner": "PM", "collaborator": "ICT 업무지원팀",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_16", "category": "착수", "order": 16,
        "title": "협력사 장비 이행",
        "question": "협력사 장비 이행을 완료했습니까?",
        "is_required": False, "tool": "", "owner": "PM", "collaborator": "",
        "when_yes": None, "when_no": None,
    },
    {
        "id": "C02_17", "category": "착수", "order": 17,
        "title": "Daas VDI 신청",
        "question": "Daas VDI 신청이 필요합니까?",
        "is_required": False, "tool": "", "owner": "PM", "collaborator": "ICT 업무지원팀",
        "sub_questions": [
            {
                "id": "vdi_cost_included",
                "question": "프로젝트 공수에 VDI 비용이 잡혀 있습니까?",
                "type": "yes_no",
            },
        ],
        "when_yes": None,
        "when_no": "Daas VDI를 신청하지 않습니다.",
    },

    # ── 분석설계 (11개) ───────────────────────────────────────────────────────
    {
        "id": "C03_01", "category": "분석설계", "order": 1,
        "title": "요구사항 정의서 작성",
        "question": "요구사항 정의서(RD)를 작성하고 현업 최종 승인을 받았는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/BA", "collaborator": "현업",
        "sub_questions": [
            {
                "id": "rd_cr_process",
                "question": "요구사항 변경(CR) 발생 시 관리 절차를 정의했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "cr_tool", "label": "CR 관리 도구/방식", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "rd_link", "label": "요구사항 정의서 링크", "type": "url", "required": False},
            {"id": "rd_approval_date", "label": "현업 승인일", "type": "date", "required": False},
            {"id": "rd_total_count", "label": "총 요구사항 건수", "type": "number", "required": False},
        ],
        "when_no": "요구사항 정의 없이 설계하면 이후 대규모 변경이 발생합니다. RD 작성 후 반드시 현업 확인을 받으세요.",
    },
    {
        "id": "C03_02", "category": "분석설계", "order": 2,
        "title": "시스템 아키텍처 설계",
        "question": "전체 시스템 아키텍처(N-Tier, MSA 등)를 설계했는가?",
        "is_required": True, "tool": "두레이", "owner": "아키텍트/PM", "collaborator": "인프라팀",
        "sub_questions": [
            {
                "id": "external_system_link",
                "question": "외부 시스템과의 연계가 존재합니까?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "ext_system_count", "label": "연계 외부 시스템 수", "type": "number"},
                    {"id": "ext_system_list", "label": "연계 시스템 목록", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "arch_doc_link", "label": "아키텍처 설계 문서 링크", "type": "url", "required": False},
            {
                "id": "arch_type", "label": "아키텍처 유형", "type": "select",
                "options": ["모놀리식", "N-Tier", "MSA", "서버리스", "기타"],
                "option_descriptions": {
                    "모놀리식": "단일 애플리케이션. 소규모/내부 시스템에 적합.",
                    "N-Tier": "프레젠테이션·비즈니스·데이터 3계층 분리. 일반적인 기업 시스템.",
                    "MSA": "서비스별 독립 배포. 대규모·고가용성 시스템에 적합하나 복잡도 높음.",
                    "서버리스": "이벤트 기반 함수 실행. 트래픽 변동이 큰 경우 적합.",
                    "기타": "위 유형에 해당하지 않는 경우.",
                },
                "required": False,
            },
        ],
        "when_no": "아키텍처 설계 없이 개발하면 기술 부채와 재설계 비용이 발생합니다.",
    },
    {
        "id": "C03_03", "category": "분석설계", "order": 3,
        "title": "화면 설계(UI/UX) 완료",
        "question": "화면 설계서(와이어프레임, 프로토타입)를 작성하고 현업 확인을 받았는가?",
        "is_required": True, "tool": "Figma/두레이", "owner": "기획/PM", "collaborator": "현업",
        "sub_questions": [
            {
                "id": "ui_accessibility",
                "question": "웹 접근성(WCAG) 기준을 고려하여 설계했는가?",
                "type": "yes_no",
            },
        ],
        "when_yes": [
            {"id": "ui_design_link", "label": "화면 설계 링크", "type": "url", "required": False},
            {"id": "ui_approval_date", "label": "현업 확인일", "type": "date", "required": False},
            {"id": "ui_screen_count", "label": "총 화면 수", "type": "number", "required": False},
        ],
        "when_no": "화면 설계 없이 개발 시 UI 변경으로 인한 재작업이 많아집니다.",
    },
    {
        "id": "C03_04", "category": "분석설계", "order": 4,
        "title": "DB 설계",
        "question": "데이터베이스 설계(ERD, 테이블 정의서)를 완료했는가?",
        "is_required": True, "tool": "ERD Tool/두레이", "owner": "DBA/개발팀", "collaborator": "DBA",
        "sub_questions": [
            {
                "id": "db_existing",
                "question": "기존 운영 DB를 연계하거나 마이그레이션합니까?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "db_migration_plan", "label": "마이그레이션 계획 링크", "type": "url"},
                    {"id": "db_compatibility_checked", "label": "기존 DB 호환성 검토 완료", "type": "yes_no"},
                ],
            },
        ],
        "when_yes": [
            {"id": "erd_link", "label": "ERD/테이블 정의서 링크", "type": "url", "required": False},
            {
                "id": "db_type", "label": "DB 유형", "type": "select",
                "options": ["Oracle", "PostgreSQL", "MySQL/MariaDB", "MSSQL", "MongoDB", "기타"],
                "required": False,
            },
            {"id": "db_table_count", "label": "테이블 수 (예상)", "type": "number", "required": False},
        ],
        "when_no": "DB 설계 없이 개발하면 데이터 정합성 문제가 발생합니다.",
    },
    {
        "id": "C03_05", "category": "분석설계", "order": 5,
        "title": "API 설계",
        "question": "API 명세서(REST/GraphQL 등)를 작성했는가?",
        "is_required": True, "tool": "Swagger/두레이", "owner": "개발팀", "collaborator": "",
        "when_yes": [
            {"id": "api_doc_link", "label": "API 문서 링크 (Swagger 등)", "type": "url", "required": False},
            {
                "id": "api_style", "label": "API 방식", "type": "select",
                "options": ["REST", "GraphQL", "gRPC", "SOAP", "기타"],
                "required": False,
            },
            {"id": "api_endpoint_count", "label": "API 엔드포인트 수 (예상)", "type": "number", "required": False},
        ],
        "when_no": "API 명세 없이 개발하면 프론트-백엔드 간 불일치가 빈발합니다.",
    },
    {
        "id": "C03_06", "category": "분석설계", "order": 6,
        "title": "인터페이스 설계",
        "question": "외부 시스템 연계 인터페이스 설계를 완료했는가?",
        "is_required": False, "tool": "두레이", "owner": "개발팀", "collaborator": "연계 시스템 담당",
        "when_yes": [
            {"id": "interface_doc_link", "label": "인터페이스 설계 문서 링크", "type": "url", "required": False},
            {"id": "interface_count", "label": "연계 인터페이스 수", "type": "number", "required": False},
            {
                "id": "interface_type", "label": "주요 연계 방식", "type": "select",
                "options": ["REST API", "DB 연계", "파일(FTP/SFTP)", "MQ (RabbitMQ/Kafka)", "기타"],
                "required": False,
            },
        ],
        "when_no": None,
    },
    {
        "id": "C03_07", "category": "분석설계", "order": 7,
        "title": "보안 설계 검토",
        "question": "아래 보안 요구사항 항목을 설계에 반영했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/개발팀", "collaborator": "보안팀",
        "sub_questions": [
            {
                "id": "security_checklist",
                "question": "반영한 보안 항목을 선택해주세요.",
                "type": "checklist",
                "items": [
                    {"id": "sec_auth", "label": "인증/인가 (SSO, OAuth, RBAC 등)"},
                    {"id": "sec_encrypt", "label": "데이터 암호화 (전송 중/저장 중)"},
                    {"id": "sec_input", "label": "입력값 검증 (SQL Injection, XSS 방지)"},
                    {"id": "sec_log", "label": "보안 감사 로그"},
                    {"id": "sec_network", "label": "네트워크 접근 제어 (방화벽, VPN)"},
                ],
            },
        ],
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
        "sub_questions": [
            {
                "id": "design_review_action",
                "question": "리뷰에서 도출된 액션아이템을 모두 처리했는가?",
                "type": "yes_no",
            },
        ],
        "when_yes": [
            {"id": "design_review_date", "label": "설계 리뷰 일자", "type": "date", "required": False},
            {"id": "design_review_minutes", "label": "리뷰 회의록 링크", "type": "url", "required": False},
            {"id": "design_review_participants", "label": "참석자 수", "type": "number", "required": False},
        ],
        "when_no": "설계 리뷰 없이 개발 착수하면 설계 오류를 개발 단계에서 발견하여 재작업 비용이 증가합니다.",
    },
    {
        "id": "C03_09", "category": "분석설계", "order": 9,
        "title": "현업 설계 최종 승인",
        "question": "화면설계, DB설계 등 주요 설계를 현업에게 최종 승인받았는가?",
        "is_required": True, "tool": "내부결재시스템", "owner": "PM", "collaborator": "현업 팀장",
        "when_yes": [
            {"id": "design_approval_date", "label": "현업 설계 승인일", "type": "date", "required": False},
            {"id": "design_approver", "label": "승인자 (현업 팀장 이상)", "type": "text", "required": False},
        ],
        "when_no": "현업 승인 없이 개발 착수 시 이후 대규모 변경 요청 가능성이 높습니다.",
    },
    {
        "id": "C03_10", "category": "분석설계", "order": 10,
        "title": "개인정보 처리 방침 검토",
        "question": "개인정보를 수집·처리하는 경우 개인정보 처리방침 반영을 검토했는가?",
        "is_required": False, "tool": "", "owner": "PM", "collaborator": "법무팀/보안팀",
        "sub_questions": [
            {
                "id": "privacy_data_types",
                "question": "수집하는 개인정보 유형을 확인했는가?",
                "type": "checklist",
                "items": [
                    {"id": "pv_name", "label": "성명/연락처 등 기본정보"},
                    {"id": "pv_sensitive", "label": "민감정보 (건강, 신용 등)"},
                    {"id": "pv_location", "label": "위치정보"},
                    {"id": "pv_biometric", "label": "생체정보"},
                ],
            },
        ],
        "when_yes": [
            {
                "id": "privacy_review_result", "label": "검토 결과", "type": "select",
                "options": ["처리방침 반영 완료", "처리방침 반영 불필요", "추가 검토 필요"],
                "required": False,
            },
            {"id": "privacy_review_date", "label": "검토 완료일", "type": "date", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C03_11", "category": "분석설계", "order": 11,
        "title": "성능 요구사항 정의",
        "question": "응답시간, 동시접속 수 등 성능 요구사항을 정의했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM/개발팀", "collaborator": "인프라팀",
        "when_yes": [
            {"id": "perf_response_time", "label": "목표 응답시간 (예: 3초 이내)", "type": "text", "required": False},
            {"id": "perf_concurrent_users", "label": "목표 동시접속 수", "type": "number", "required": False},
            {"id": "perf_tps", "label": "목표 TPS", "type": "number", "required": False},
        ],
        "when_no": None,
    },

    # ── 개발중 (8개) ──────────────────────────────────────────────────────────
    {
        "id": "C04_01", "category": "개발중", "order": 1,
        "title": "주간 진척 보고",
        "question": "이번 주 개발 진척을 현업 및 팀장에게 보고했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "현업/팀장",
        "sub_questions": [
            {
                "id": "schedule_risk",
                "question": "현재 일정 지연 리스크가 존재합니까?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "delay_reason", "label": "지연 원인 및 대응 방안", "type": "text"},
                    {"id": "delay_days", "label": "예상 지연 일수", "type": "number"},
                ],
            },
        ],
        "when_yes": [
            {"id": "progress_report_link", "label": "이번 주 진척 보고 링크", "type": "url", "required": False},
            {"id": "progress_percent", "label": "현재 개발 진척률(%)", "type": "number", "required": False},
        ],
        "when_no": "주간 보고 누락 시 이해관계자들의 불안감이 높아지고 리스크 조기 대응이 어렵습니다.",
    },
    {
        "id": "C04_02", "category": "개발중", "order": 2,
        "title": "코드 리뷰 실시",
        "question": "개발 중 정기적인 코드 리뷰를 실시하고 있는가?",
        "is_required": True, "tool": "GitLab", "owner": "개발팀", "collaborator": "",
        "sub_questions": [
            {
                "id": "review_tool_confirmed",
                "question": "코드 리뷰 도구 및 기준이 팀 내에 공유되어 있는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "review_standard_link", "label": "코드 리뷰 기준 문서 링크", "type": "url"},
                ],
            },
        ],
        "when_yes": [
            {
                "id": "code_review_cycle", "label": "코드 리뷰 주기", "type": "select",
                "options": ["PR 단위", "매일", "매주", "스프린트 종료 시"],
                "required": False,
            },
            {"id": "code_review_tool", "label": "사용 도구", "type": "text", "required": False},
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
            {
                "id": "unit_test_framework", "label": "사용 테스트 프레임워크", "type": "select",
                "options": ["JUnit", "Jest", "pytest", "Mocha", "기타"],
                "required": False,
            },
        ],
        "when_no": "단위 테스트 없이는 기능 변경 시 회귀 버그를 조기에 감지할 수 없습니다.",
    },
    {
        "id": "C04_04", "category": "개발중", "order": 4,
        "title": "이슈 관리 현황 점검",
        "question": "현재 오픈 이슈를 점검하고 우선순위를 조정했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "",
        "sub_questions": [
            {
                "id": "critical_issue_exists",
                "question": "Critical/High 이슈가 현재 존재합니까?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "critical_issue_detail", "label": "Critical/High 이슈 내용 및 조치 계획", "type": "text"},
                    {"id": "critical_due_date", "label": "해결 목표일", "type": "date"},
                ],
            },
        ],
        "when_yes": [
            {"id": "open_issue_count", "label": "현재 오픈 이슈 수", "type": "number", "required": False},
            {"id": "critical_issue_count", "label": "Critical/High 이슈 수", "type": "number", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_05", "category": "개발중", "order": 5,
        "title": "요구사항 변경 관리",
        "question": "요구사항 변경(CR)이 발생한 경우 공식 절차를 통해 처리했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "sub_questions": [
            {
                "id": "cr_scope_impact",
                "question": "변경으로 인한 일정 또는 비용 영향이 있는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "cr_impact_detail", "label": "영향 내용 (일정 지연, 추가 비용 등)", "type": "text"},
                    {"id": "cr_approved_by", "label": "변경 승인자", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "cr_count", "label": "처리된 CR 수", "type": "number", "required": False},
            {"id": "cr_link", "label": "CR 목록 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_06", "category": "개발중", "order": 6,
        "title": "보안 취약점 점검",
        "question": "개발 중 정기적인 보안 취약점 점검(SAST 등)을 실시했는가?",
        "is_required": False, "tool": "보안 스캐너", "owner": "개발팀", "collaborator": "보안팀",
        "sub_questions": [
            {
                "id": "security_issue_found",
                "question": "점검 결과 취약점이 발견되었는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "security_issue_resolved", "label": "발견된 취약점을 모두 조치했는가?", "type": "yes_no"},
                    {"id": "security_issue_detail", "label": "미조치 취약점 및 사유 (있는 경우)", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {
                "id": "security_scan_result", "label": "최근 점검 결과", "type": "select",
                "options": ["이슈 없음", "Low 이슈 있음 (조치 완료)", "Medium 이슈 있음 (조치 중)", "High 이슈 있음 (긴급)"],
                "required": False,
            },
            {"id": "security_scan_date", "label": "최근 점검일", "type": "date", "required": False},
        ],
        "when_no": "보안 취약점 점검 없이 오픈 시 외부 해킹 및 내부 정보 유출 위험이 있습니다.",
    },
    {
        "id": "C04_07", "category": "개발중", "order": 7,
        "title": "중간 현업 시연",
        "question": "개발 중 중간 시연을 현업에게 실시했는가?",
        "is_required": False, "tool": "두레이", "owner": "PM", "collaborator": "현업",
        "when_yes": [
            {"id": "demo_date", "label": "시연 일자", "type": "date", "required": False},
            {"id": "demo_feedback", "label": "현업 피드백 요약", "type": "text", "required": False},
            {"id": "demo_action_items", "label": "피드백 반영 액션아이템 수", "type": "number", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C04_08", "category": "개발중", "order": 8,
        "title": "개발 완료 체크",
        "question": "개발이 완료되어 테스트 환경에 배포했는가?",
        "is_required": True, "tool": "GitLab CI", "owner": "개발팀", "collaborator": "PM",
        "sub_questions": [
            {
                "id": "test_env_verified",
                "question": "테스트 환경에서 주요 기능이 정상 작동함을 확인했는가?",
                "type": "yes_no",
            },
        ],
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
        "sub_questions": [
            {
                "id": "integration_test_fail_exists",
                "question": "테스트 실패 항목이 있는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "fail_resolution_plan", "label": "미통과 항목 해결 계획", "type": "text"},
                    {"id": "fail_resolved_date", "label": "해결 완료 예정일", "type": "date"},
                ],
            },
        ],
        "when_yes": [
            {"id": "integration_test_result", "label": "테스트 결과 링크", "type": "url", "required": False},
            {"id": "pass_rate", "label": "테스트 통과율(%)", "type": "number", "required": False},
            {"id": "test_case_count", "label": "총 테스트케이스 수", "type": "number", "required": False},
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
            {"id": "uat_participants", "label": "UAT 참여 현업 담당자 수", "type": "number", "required": False},
        ],
        "when_no": "UAT 미완료 시 현업 오픈 승인을 받을 수 없습니다.",
    },
    {
        "id": "C05_03", "category": "오픈전", "order": 3,
        "title": "성능 테스트 완료",
        "question": "부하 테스트(Load Test) 등 성능 테스트를 완료했는가?",
        "is_required": False, "tool": "JMeter/Locust", "owner": "개발팀", "collaborator": "인프라팀",
        "sub_questions": [
            {
                "id": "perf_target_met",
                "question": "목표 성능 요구사항(응답시간, TPS 등)을 충족했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "perf_actual_result", "label": "실측 성능 결과 요약", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "performance_test_result", "label": "성능 테스트 결과 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C05_04", "category": "오픈전", "order": 4,
        "title": "보안 취약점 점검 (오픈전 최종)",
        "question": "오픈 전 최종 보안 취약점 점검(DAST/모의해킹 등)을 완료했는가?",
        "is_required": True, "tool": "보안 도구", "owner": "보안팀", "collaborator": "PM",
        "sub_questions": [
            {
                "id": "security_issue_found_final",
                "question": "최종 점검에서 취약점이 발견되었는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {
                        "id": "all_issues_resolved",
                        "question": "발견된 모든 취약점을 조치 완료했는가?",
                        "type": "yes_no",
                        "when_yes_items": [
                            {"id": "resolved_evidence_link", "label": "조치 완료 증빙 링크", "type": "url"},
                        ],
                    },
                ],
            },
        ],
        "when_yes": [
            {"id": "final_security_result", "label": "최종 보안 점검 결과 링크", "type": "url", "required": False},
            {"id": "security_check_date", "label": "점검 일자", "type": "date", "required": False},
        ],
        "when_no": "보안 취약점 미점검 시 오픈이 지연되거나 오픈 후 보안 사고가 발생할 수 있습니다.",
    },
    {
        "id": "C05_05", "category": "오픈전", "order": 5,
        "title": "운영 서버 준비",
        "question": "운영 서버가 준비되고 배포 환경이 구성되었는가?",
        "is_required": True, "tool": "내부시스템", "owner": "인프라팀", "collaborator": "PM",
        "sub_questions": [
            {
                "id": "ha_dr_configured",
                "question": "고가용성(HA) 또는 재해복구(DR) 구성이 필요합니까?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "ha_dr_ready", "label": "HA/DR 구성 완료 확인", "type": "yes_no"},
                    {"id": "ha_dr_spec", "label": "구성 방식 설명", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "prod_server_spec", "label": "운영 서버 사양/구성 메모", "type": "text", "required": False},
            {"id": "deploy_pipeline_ready", "label": "배포 파이프라인 준비 확인", "type": "yes_no", "required": False},
        ],
        "when_no": "운영 서버 미준비 시 오픈이 불가합니다.",
    },
    {
        "id": "C05_06", "category": "오픈전", "order": 6,
        "title": "데이터 마이그레이션 완료",
        "question": "기존 데이터를 신규 시스템으로 마이그레이션했는가?",
        "is_required": False, "tool": "ETL 도구", "owner": "DBA/개발팀", "collaborator": "현업",
        "sub_questions": [
            {
                "id": "migration_verified",
                "question": "마이그레이션 후 데이터 정합성을 검증했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "migration_verify_method", "label": "검증 방법 (건수 비교, 샘플 검수 등)", "type": "text"},
                    {"id": "migration_verify_result", "label": "검증 결과", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "migration_result", "label": "마이그레이션 결과 링크", "type": "url", "required": False},
            {"id": "migrated_records", "label": "마이그레이션 건수", "type": "number", "required": False},
            {"id": "migration_date", "label": "마이그레이션 완료일", "type": "date", "required": False},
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
            {"id": "training_material_link", "label": "교육 자료 링크", "type": "url", "required": False},
        ],
        "when_no": "교육 미실시 시 오픈 후 운영 혼란 및 문의 폭주가 발생합니다.",
    },
    {
        "id": "C05_08", "category": "오픈전", "order": 8,
        "title": "사용자 매뉴얼 작성",
        "question": "사용자 매뉴얼(운영 가이드)을 작성하고 배포했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/기획", "collaborator": "현업",
        "when_yes": [
            {"id": "manual_link", "label": "매뉴얼 링크", "type": "url", "required": False},
            {
                "id": "manual_type", "label": "매뉴얼 유형", "type": "select",
                "options": ["사용자 매뉴얼", "관리자 매뉴얼", "운영 가이드", "전체 포함"],
                "required": False,
            },
        ],
        "when_no": "매뉴얼 없이 오픈 시 운영 담당자 혼란 및 반복적인 사용법 문의가 증가합니다.",
    },
    {
        "id": "C05_09", "category": "오픈전", "order": 9,
        "title": "롤백 계획 수립",
        "question": "오픈 실패 시 롤백(Rollback) 계획을 수립했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM/인프라팀", "collaborator": "",
        "sub_questions": [
            {
                "id": "rollback_rehearsed",
                "question": "롤백 절차를 사전에 리허설(테스트)했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "rollback_rehearsal_date", "label": "리허설 일자", "type": "date"},
                    {"id": "rollback_time_min", "label": "예상 롤백 소요 시간(분)", "type": "number"},
                ],
            },
        ],
        "when_yes": [
            {"id": "rollback_plan_link", "label": "롤백 계획 문서 링크", "type": "url", "required": False},
            {"id": "rollback_owner", "label": "롤백 의사결정권자", "type": "text", "required": False},
        ],
        "when_no": "롤백 계획 없이 오픈 시 장애 발생 시 복구에 많은 시간이 소요됩니다.",
    },
    {
        "id": "C05_10", "category": "오픈전", "order": 10,
        "title": "오픈 시나리오 작성",
        "question": "오픈 당일 작업 순서 및 담당자를 정의한 오픈 시나리오를 작성했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "인프라팀/개발팀",
        "sub_questions": [
            {
                "id": "scenario_rehearsed",
                "question": "오픈 시나리오를 사전에 전체 팀과 공유하고 리허설했는가?",
                "type": "yes_no",
            },
        ],
        "when_yes": [
            {"id": "open_scenario_link", "label": "오픈 시나리오 문서 링크", "type": "url", "required": False},
            {"id": "open_scheduled_date", "label": "오픈 예정일시", "type": "date", "required": False},
        ],
        "when_no": "시나리오 없이 오픈하면 당일 혼란 및 누락 작업이 발생합니다.",
    },
    {
        "id": "C05_11", "category": "오픈전", "order": 11,
        "title": "현업 오픈 최종 승인",
        "question": "현업 담당자(팀장 이상)로부터 오픈 최종 승인을 받았는가?",
        "is_required": True, "tool": "내부결재시스템", "owner": "PM", "collaborator": "현업 팀장",
        "when_yes": [
            {"id": "final_approval_date", "label": "최종 승인일", "type": "date", "required": False},
            {"id": "final_approver", "label": "승인자 (현업 팀장 이상)", "type": "text", "required": False},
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
            {"id": "ict_approver", "label": "승인자 (팀장/센터장)", "type": "text", "required": False},
        ],
        "when_no": "ICT 내부 승인 없이는 오픈이 불가합니다.",
    },
    {
        "id": "C05_13", "category": "오픈전", "order": 13,
        "title": "모니터링 체계 구성",
        "question": "오픈 후 모니터링 대시보드 및 알람 체계를 구성했는가?",
        "is_required": True, "tool": "모니터링 도구", "owner": "인프라팀", "collaborator": "PM",
        "sub_questions": [
            {
                "id": "alert_channel_set",
                "question": "알람 수신 채널(이메일/두레이/전화 등)을 설정했는가?",
                "type": "checklist",
                "items": [
                    {"id": "alert_email", "label": "이메일 알람"},
                    {"id": "alert_dooray", "label": "두레이 메신저 알람"},
                    {"id": "alert_sms", "label": "SMS/전화 알람"},
                    {"id": "alert_dashboard", "label": "실시간 대시보드"},
                ],
            },
        ],
        "when_yes": [
            {"id": "monitoring_url", "label": "모니터링 대시보드 URL", "type": "url", "required": False},
            {"id": "alert_threshold", "label": "알람 임계값 설명 (예: CPU 80% 이상)", "type": "text", "required": False},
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
            {"id": "oncall_person", "label": "오픈 초기 온콜 담당자", "type": "text", "required": False},
        ],
        "when_no": "장애 대응 프로세스 미공유 시 장애 시 역할 혼선이 발생합니다.",
    },
    {
        "id": "C05_15", "category": "오픈전", "order": 15,
        "title": "백업 체계 확인",
        "question": "DB 및 파일 백업 체계가 설정되어 정상 작동하는지 확인했는가?",
        "is_required": True, "tool": "내부시스템", "owner": "인프라팀/DBA", "collaborator": "PM",
        "sub_questions": [
            {
                "id": "backup_restore_tested",
                "question": "백업 데이터 복구(Restore) 테스트를 실시했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "restore_test_date", "label": "복구 테스트 일자", "type": "date"},
                    {"id": "restore_time_min", "label": "복구 소요 시간(분)", "type": "number"},
                ],
            },
        ],
        "when_yes": [
            {
                "id": "backup_cycle", "label": "백업 주기", "type": "select",
                "options": ["실시간", "1시간", "1일", "1주일"],
                "required": False,
            },
            {"id": "backup_retention", "label": "백업 보존 기간 (예: 30일)", "type": "text", "required": False},
        ],
        "when_no": "백업 체계 미설정 시 장애 시 데이터 유실 위험이 있습니다.",
    },
    {
        "id": "C05_16", "category": "오픈전", "order": 16,
        "title": "법적 고지 검토",
        "question": "개인정보 처리방침, 이용약관 등 법적 고지 사항이 시스템에 반영되었는가?",
        "is_required": False, "tool": "", "owner": "법무팀", "collaborator": "PM",
        "when_yes": [
            {"id": "legal_notice_link", "label": "법적 고지 화면 링크", "type": "url", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C05_17", "category": "오픈전", "order": 17,
        "title": "오픈 최종 체크리스트 완료",
        "question": "오픈 전 필수 체크리스트를 모두 완료하고 오픈 준비가 완료되었는가?",
        "is_required": True, "tool": "", "owner": "PM", "collaborator": "전체 팀원",
        "sub_questions": [
            {
                "id": "final_review_participants",
                "question": "전체 팀원이 참여한 최종 오픈 준비 미팅을 실시했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "final_meeting_date", "label": "최종 미팅 일자", "type": "date"},
                ],
            },
        ],
        "when_yes": [
            {"id": "final_checklist_completed", "label": "최종 체크리스트 완료 확인", "type": "yes_no", "required": True},
        ],
        "when_no": "모든 오픈 전 필수 항목이 완료되어야 오픈할 수 있습니다.",
    },

    # ── 오픈후 (5개) ──────────────────────────────────────────────────────────
    {
        "id": "C06_01", "category": "오픈후", "order": 1,
        "title": "오픈 후 집중 모니터링 (1주일)",
        "question": "오픈 후 1주일간 집중 모니터링을 실시했는가?",
        "is_required": True, "tool": "모니터링 도구", "owner": "PM/인프라팀", "collaborator": "",
        "sub_questions": [
            {
                "id": "major_issue_occurred",
                "question": "모니터링 중 주요 장애 또는 이슈가 발생했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "major_issue_detail", "label": "주요 이슈 내용 및 조치 결과", "type": "text"},
                    {"id": "major_issue_resolved", "label": "이슈 해결 완료 여부", "type": "yes_no"},
                ],
            },
        ],
        "when_yes": [
            {"id": "monitoring_report_link", "label": "모니터링 보고서 링크", "type": "url", "required": False},
            {"id": "monitoring_end_date", "label": "집중 모니터링 종료일", "type": "date", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C06_02", "category": "오픈후", "order": 2,
        "title": "사용자 피드백 수집",
        "question": "오픈 후 사용자 피드백을 수집하고 개선 사항을 도출했는가?",
        "is_required": True, "tool": "두레이/설문", "owner": "PM", "collaborator": "현업",
        "sub_questions": [
            {
                "id": "improvement_registered",
                "question": "피드백 기반 개선 과제를 이슈 트래커에 등록했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "improvement_link", "label": "개선 과제 목록 링크", "type": "url"},
                ],
            },
        ],
        "when_yes": [
            {"id": "feedback_summary", "label": "피드백 요약", "type": "text", "required": False},
            {"id": "improvement_items", "label": "도출된 개선 항목 수", "type": "number", "required": False},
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
            {"id": "warranty_contact", "label": "하자 보수 담당 연락처", "type": "text", "required": False},
            {"id": "warranty_issue_count", "label": "하자 보수 접수 건수", "type": "number", "required": False},
        ],
        "when_no": "하자 보수 체계 없이는 오픈 후 이슈 대응이 느려져 현업 불만이 증가합니다.",
    },
    {
        "id": "C06_04", "category": "오픈후", "order": 4,
        "title": "프로젝트 완료 보고",
        "question": "경영진 및 현업 대상 프로젝트 완료 보고를 실시했는가?",
        "is_required": True, "tool": "두레이", "owner": "PM", "collaborator": "팀장",
        "when_yes": [
            {"id": "close_report_link", "label": "완료 보고서 링크", "type": "url", "required": False},
            {"id": "close_report_date", "label": "완료 보고일", "type": "date", "required": False},
            {"id": "close_report_approver", "label": "최종 승인자", "type": "text", "required": False},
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
            {"id": "retro_date", "label": "회고 실시일", "type": "date", "required": False},
            {"id": "retro_lessons_count", "label": "도출된 교훈 건수", "type": "number", "required": False},
        ],
        "when_yes_message": "회고 내용을 팀 위키에 공유하여 다음 프로젝트에 활용하세요.",
        "when_no": None,
    },

    # ── 상시 (5개) ────────────────────────────────────────────────────────────
    {
        "id": "C07_01", "category": "상시", "order": 1,
        "title": "정기 보안 점검",
        "question": "분기별 정기 보안 점검을 실시하고 있는가?",
        "is_required": True, "tool": "보안 도구", "owner": "보안팀", "collaborator": "인프라팀",
        "sub_questions": [
            {
                "id": "security_issue_found_regular",
                "question": "이번 점검에서 취약점이 발견되었는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "regular_issue_resolved", "label": "발견된 취약점 조치 완료 여부", "type": "yes_no"},
                    {"id": "regular_issue_detail", "label": "취약점 내용 및 조치 계획", "type": "text"},
                ],
            },
        ],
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
        "sub_questions": [
            {
                "id": "backup_failure_occurred",
                "question": "최근 백업 실패가 발생했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "backup_failure_cause", "label": "실패 원인 및 조치 내용", "type": "text"},
                    {"id": "backup_failure_resolved", "label": "재발 방지 조치 완료", "type": "yes_no"},
                ],
            },
        ],
        "when_yes": [
            {
                "id": "backup_check_cycle", "label": "백업 확인 주기", "type": "select",
                "options": ["매일", "매주", "매월"],
                "required": False,
            },
            {"id": "last_restore_test_date", "label": "최근 복구 테스트일", "type": "date", "required": False},
        ],
        "when_no": "백업 미확인 시 장애 시 데이터 유실 위험이 있습니다.",
    },
    {
        "id": "C07_03", "category": "상시", "order": 3,
        "title": "협력사 인원 현황 관리",
        "question": "투입 협력사 인원의 현황(신규/퇴소/교체)을 최신으로 관리하고 있는가?",
        "is_required": True, "tool": "CPM 시스템", "owner": "PM", "collaborator": "인사팀",
        "sub_questions": [
            {
                "id": "personnel_change_occurred",
                "question": "이번 달 협력사 인원 변동(신규/퇴소/교체)이 있었는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "access_revoked", "label": "퇴소 인원의 시스템 접근권한 회수 완료", "type": "yes_no"},
                    {"id": "new_member_registered", "label": "신규 인원의 시스템 등록 완료", "type": "yes_no"},
                ],
            },
        ],
        "when_yes": [
            {"id": "current_vendor_count", "label": "현재 투입 협력사 인원 수", "type": "number", "required": False},
            {"id": "last_update_date", "label": "현황 최종 업데이트일", "type": "date", "required": False},
        ],
        "when_no": "협력사 인원 현황 미관리 시 보안 및 접근권한 이슈가 발생합니다.",
    },
    {
        "id": "C07_04", "category": "상시", "order": 4,
        "title": "시스템 사용량 모니터링",
        "question": "서버 자원(CPU/메모리/디스크) 사용량을 주기적으로 모니터링하는가?",
        "is_required": False, "tool": "모니터링 도구", "owner": "인프라팀", "collaborator": "",
        "sub_questions": [
            {
                "id": "resource_alert_triggered",
                "question": "최근 자원 임계치 초과 알람이 발생했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "resource_action_taken", "label": "조치 내용 (증설, 최적화 등)", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "monitoring_tool", "label": "사용 모니터링 도구", "type": "text", "required": False},
            {"id": "monitoring_cycle", "label": "모니터링 주기", "type": "text", "required": False},
        ],
        "when_no": None,
    },
    {
        "id": "C07_05", "category": "상시", "order": 5,
        "title": "장애 이력 관리",
        "question": "장애 발생 이력 및 조치 내용을 기록하고 재발 방지 대책을 수립하는가?",
        "is_required": False, "tool": "두레이", "owner": "PM/인프라팀", "collaborator": "",
        "sub_questions": [
            {
                "id": "recent_incident_occurred",
                "question": "최근 1개월 내 장애가 발생했는가?",
                "type": "yes_no",
                "when_yes_items": [
                    {"id": "incident_rca_done", "label": "RCA(근본원인분석)를 완료했는가?", "type": "yes_no"},
                    {"id": "recurrence_prevention", "label": "재발 방지 대책 내용", "type": "text"},
                ],
            },
        ],
        "when_yes": [
            {"id": "incident_log_link", "label": "장애 이력 링크", "type": "url", "required": False},
            {"id": "incident_count_monthly", "label": "이번 달 장애 건수", "type": "number", "required": False},
        ],
        "when_no": None,
    },
]
