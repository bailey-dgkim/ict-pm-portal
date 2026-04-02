"""
DM 이메일 텍스트에서 협력사 인원 정보를 자동 추출하는 파서.
정규식 기반으로 한국어/영문 패턴 모두 처리.
"""
import re
from typing import Dict, Any, List


# ── 공통 패턴 정의 ─────────────────────────────────────────
_SEP = r'[\s]*[:：]\s*'        # 일반 구분자
_SEP_T = r'[\s]*[:：|]\s*'    # 표(|) 포함 구분자

_COMMON = {
    'name': [
        r'(?:성명|이름|Name|성함)' + _SEP_T + r'([가-힣a-zA-Z][가-힣a-zA-Z\s]{0,10})',
    ],
    'company': [
        r'(?:소속\s*회사|회사명|회사|소속|Company|Affiliation)' + _SEP_T + r'([^\n\r:：|]{2,40})',
    ],
    'phone': [
        r'(?:연락처|전화번호|전화|이동전화|휴대전화|Mobile|Phone|TEL|HP)' + _SEP_T + r'([\d\-\+\(\)\s]{7,20})',
        r'\b(01[016789]-?\d{3,4}-?\d{4})\b',
    ],
    'email': [
        r'(?:이메일|E[-\s]?mail|메일|외부\s*이메일|개인\s*이메일)' + _SEP_T + r'([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})',
        r'\b([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})\b',
    ],
    'position': [
        r'(?:직급|직위|직책|Position|Title|직함)' + _SEP_T + r'([^\n\r:：|]{1,20})',
        r'\b(사원|주임|대리|과장|차장|부장|이사|상무|전무|부사장|사장|팀장|수석|선임|책임|연구원|엔지니어)\b',
    ],
    'department': [
        r'(?:부서|팀|소속\s*부서|Department|Team)' + _SEP_T + r'([^\n\r:：|]{1,30})',
    ],
    'birth_date': [
        r'(?:생년월일|생일|Birth\s*(?:Date)?|DOB)' + _SEP_T + r'(\d{4}[-./년]\s*\d{1,2}[-./월]\s*\d{1,2}일?)',
        r'\b(\d{4}-\d{2}-\d{2})\b',
    ],
    'application_reason': [
        r'(?:신청\s*사유|사유|Reason|신청\s*목적)\s*[:：]\s*([^\n\r]{5,100})',
    ],
    'nationality': [
        r'(?:국적|Nationality)\s*[:：]\s*([^\n\r:：]{1,20})',
    ],
    'gender': [
        r'(?:성별|Gender|Sex)\s*[:：]\s*([^\n\r:：]{1,10})',
        r'\b(남성|여성|남자|여자|Male|Female)\b',
    ],
    # DM 계정 신청 폼 전용 필드
    'mobile_phone': [
        r'(?:이동전화|휴대전화|휴대폰|핸드폰|Mobile)\s*[:：]\s*([\d\-\+\(\)\s]{7,20})',
        r'\b(01[016789]-?\d{3,4}-?\d{4})\b',
    ],
    'direct_line': [
        r'(?:전화번호|직통|유선|내선|TEL|Tel)\s*[:：]\s*([\d\-\+\(\)\s]{7,20})',
    ],
    'fax': [
        r'(?:팩스|FAX|Fax)\s*[:：]\s*([\d\-\+\(\)\s]{7,20})',
    ],
    'user_name': [
        r'(?:사용자\s*명|사용자명|User\s*Name|Username|ID)\s*[:：]\s*([A-Za-z0-9가-힣_.\-]{2,30})',
    ],
    'english_name': [
        r'(?:영문\s*성명|영문명|English\s*Name)\s*[:：]\s*([A-Za-z][\s A-Za-z\-]{1,40})',
    ],
    'first_name': [
        r'(?:이름|First\s*Name|Given\s*Name)\s*[:：]\s*([가-힣A-Za-z]{1,20})',
    ],
    'last_name': [
        r'(?:성(?!\s*명|\s*별|\s*함)|Last\s*Name|Family\s*Name|Surname)\s*[:：]\s*([가-힣A-Za-z]{1,10})',
    ],
    'display_name': [
        r'(?:사용자\s*표기명|표기명|Display\s*Name)\s*[:：]\s*([^\n\r:：]{1,30})',
    ],
    'management_dept': [
        r'(?:관리\s*부서|관리부서|Managing\s*(?:Dept|Department))\s*[:：]\s*([^\n\r:：]{1,40})',
    ],
    'account_expiry': [
        r'(?:계정\s*출료일|출료일|계정\s*만료일|만료일|Expiry\s*Date|Account\s*Expiry)\s*[:：]\s*(\d{4}[-./년]\s*\d{1,2}[-./월]\s*\d{1,2}일?)',
    ],
}

_ACCESS_CARD = {
    'access_type': [
        r'(?:출입\s*구분|출입\s*방식|구분|Access\s*Type)\s*[:：]\s*([^\n\r:：]{1,20})',
    ],
    'period_start': [
        r'기간\s*[:：]\s*(\d{4}[-./]\d{1,2}[-./]\d{1,2})\s*[~\-\–]',
        r'(?:시작일|출입\s*시작|From)\s*[:：]\s*(\d{4}[-./]\d{1,2}[-./]\d{1,2})',
    ],
    'period_end': [
        r'기간\s*[:：]\s*\d{4}[-./]\d{1,2}[-./]\d{1,2}\s*[~\-\–]\s*(\d{4}[-./]\d{1,2}[-./]\d{1,2})',
        r'(?:종료일|출입\s*종료|To)\s*[:：]\s*(\d{4}[-./]\d{1,2}[-./]\d{1,2})',
    ],
    'access_areas': [
        r'(?:출입\s*지역|출입\s*구역|출입처|지역|Area|Location)\s*[:：]\s*([^\n\r:：]{3,80})',
    ],
    'purpose': [
        r'(?:출입\s*목적|목적|Purpose)\s*[:：]\s*([^\n\r:：]{3,100})',
    ],
    'signature': [
        r'(?:서명|Signature|신청자)\s*[:：]\s*([가-힣a-zA-Z][\S]{0,10})',
    ],
}

_SRMS_PERSON = {
    'company_name': [
        r'(?:회사명|업체명|소속\s*회사|Company)' + _SEP_T + r'([^\n\r:：|]{2,40})',
    ],
    'external_email': [
        r'(?:외부\s*이메일|개인\s*이메일|External\s*Email)' + _SEP_T + r'([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})',
        r'\b([A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,})\b',
    ],
}

_SRMS_PC = {
    'pc_type': [
        r'(?:PC\s*유형|PC\s*종류|유형|Type)\s*[:：]\s*([^\n\r:：]{1,20})',
        r'\b(노트북|데스크탑|데스크\s*탑|Laptop|Desktop|Tablet|태블릿)\b',
    ],
    'model_name': [
        r'(?:모델명|모델|Model(?:\s*Name)?)\s*[:：]\s*([^\n\r:：]{2,50})',
    ],
    'serial_number': [
        r'(?:시리얼(?:\s*번호)?|S/?N|Serial(?:\s*Number)?)\s*[:：]\s*([A-Za-z0-9\-]{4,30})',
    ],
    'mac_address': [
        r'(?:MAC\s*(?:주소|Address)?)\s*[:：]\s*([0-9A-Fa-f]{2}(?:[:\-][0-9A-Fa-f]{2}){5})',
        r'\b([0-9A-Fa-f]{2}(?::[0-9A-Fa-f]{2}){5})\b',
    ],
    'residence_type': [
        r'\b(상주|비상주)\b',
    ],
    'ad_account': [
        r'(?:AD\s*계정|AD\s*Account|도메인\s*계정)\s*[:：]\s*([A-Za-z0-9._\-]{3,30})',
    ],
    'groupware_account': [
        r'(?:그룹웨어\s*(?:계정)?|Groupware)\s*[:：]\s*([A-Za-z0-9._%+\-@]{3,50})',
    ],
    'os': [
        r'(?:OS|운영\s*체제|운영체제)\s*[:：]\s*([^\n\r:：]{3,30})',
        r'\b(Windows\s*\d+|macOS[^\s]*|Ubuntu[^\s]*|Linux[^\s]*)\b',
    ],
    'work_start_date': [
        r'(?:투입\s*일자|업무\s*투입|투입일|Start\s*Date|시작일)\s*[:：]\s*(\d{4}[-./]\d{1,2}[-./]\d{1,2})',
    ],
}


def _preprocess_table(text: str) -> str:
    """
    표 형태 이메일을 'key: value' 형태로 변환.
    | 직급 | 대리 |  →  직급: 대리
    직급\t대리      →  직급: 대리
    """
    lines = text.splitlines()
    out = []
    for line in lines:
        # 파이프(|) 구분 표 처리
        if '|' in line:
            cells = [c.strip() for c in line.split('|') if c.strip()]
            if len(cells) == 2:
                out.append(f"{cells[0]}: {cells[1]}")
                continue
            elif len(cells) >= 3:
                # 헤더 행 (항목|내용 등)은 그냥 통과
                pass
        # 탭 구분자 처리
        if '\t' in line:
            parts = [p.strip() for p in line.split('\t') if p.strip()]
            if len(parts) == 2:
                out.append(f"{parts[0]}: {parts[1]}")
                continue
        out.append(line)
    return '\n'.join(out)


def _extract(text: str, patterns: List[str]) -> str | None:
    # 원본 + 표 전처리 버전 둘 다 시도
    candidates = [text, _preprocess_table(text)]
    for candidate in candidates:
        for pattern in patterns:
            m = re.search(pattern, candidate, re.IGNORECASE | re.MULTILINE)
            if m:
                val = m.group(1).strip() if m.lastindex and m.lastindex >= 1 else m.group(0).strip()
                val = re.sub(r'\s+', ' ', val).strip()
                if val:
                    return val
    return None


def _normalize_date(raw: str) -> str:
    """날짜 문자열을 YYYY-MM-DD 형식으로 정규화."""
    raw = re.sub(r'년|월', '-', raw)
    raw = re.sub(r'일', '', raw)
    raw = re.sub(r'[./\s]', '-', raw)
    raw = re.sub(r'-+', '-', raw).strip('-')
    parts = raw.split('-')
    if len(parts) == 3:
        try:
            return f"{int(parts[0]):04d}-{int(parts[1]):02d}-{int(parts[2]):02d}"
        except ValueError:
            pass
    return raw


def _normalize_phone(raw: str) -> str:
    digits = re.sub(r'\D', '', raw)
    if len(digits) == 11:
        return f"{digits[:3]}-{digits[3:7]}-{digits[7:]}"
    if len(digits) == 10:
        return f"{digits[:3]}-{digits[3:6]}-{digits[6:]}"
    return raw.strip()


def _normalize_gender(raw: str) -> str:
    if re.search(r'남|male', raw, re.IGNORECASE):
        return '남'
    if re.search(r'여|female', raw, re.IGNORECASE):
        return '여'
    return raw.strip()


def parse_email(email_text: str, milestone: int) -> Dict[str, Any]:
    """
    DM 이메일 텍스트를 파싱하여 해당 마일즈스톤에 필요한 필드를 추출합니다.

    Args:
        email_text: 이메일 본문 텍스트
        milestone: 1=HKIM, 2=출입증, 3=SRMS

    Returns:
        {extracted_data, confidence, fields_status}
    """
    text = email_text

    # 마일즈스톤별 필드 집합 결정
    if milestone == 1:
        field_map = {**_COMMON}
        result_keys = [
            'mobile_phone', 'direct_line', 'fax', 'birth_date',
            'user_name', 'english_name', 'first_name', 'last_name', 'display_name',
            'company', 'name', 'department', 'management_dept',
            'account_expiry',
            'email', 'position', 'application_reason',
        ]
    elif milestone == 2:
        field_map = {**_COMMON, **_ACCESS_CARD}
        result_keys = ['name', 'company', 'phone', 'email', 'gender', 'birth_date',
                       'nationality', 'access_type', 'period_start', 'period_end',
                       'access_areas', 'purpose', 'signature']
    else:  # milestone == 3
        field_map = {**_COMMON, **_SRMS_PERSON, **_SRMS_PC}
        result_keys = ['company_name', 'name', 'phone', 'external_email', 'birth_date',
                       'position', 'pc_type', 'model_name', 'serial_number',
                       'mac_address', 'residence_type', 'ad_account',
                       'groupware_account', 'os', 'work_start_date']

    extracted: Dict[str, Any] = {}
    fields_status: Dict[str, str] = {}

    for key in result_keys:
        patterns = field_map.get(key, [])
        val = _extract(text, patterns)
        if val is not None:
            # 후처리
            if 'date' in key:
                val = _normalize_date(val)
            elif key == 'phone':
                val = _normalize_phone(val)
            elif key == 'gender':
                val = _normalize_gender(val)
            elif key == 'access_areas':
                areas = re.split(r'[,，、·/\s]+', val)
                val = [a.strip() for a in areas if a.strip()]
            elif key == 'nationality':
                if re.search(r'한국|대한|Korea', val, re.IGNORECASE):
                    val = '한국'
            elif key == 'residence_type':
                val = '상주' if '상주' in val else '비상주'

            extracted[key] = val
            fields_status[key] = 'extracted'
        else:
            fields_status[key] = 'missing'

    total = len(result_keys)
    found = sum(1 for s in fields_status.values() if s == 'extracted')
    confidence = round(found / total * 100) if total > 0 else 0

    return {
        'extracted_data': extracted,
        'confidence': confidence,
        'fields_status': fields_status,
        'total_fields': total,
        'extracted_count': found,
    }
