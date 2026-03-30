# Power Automate 설정 가이드
## ICT PM 포탈 — 이메일 자동 인원 등록 플로우

---

## 플로우 개요

```
Outlook 이메일 수신
    ↓
[조건] 제목/본문에 "투입" 또는 "퇴소" 키워드 포함?
    ↓ YES
담당자에게 Approval 알림 전송
("이게 인력 투입/퇴소 이메일입니까?")
    ↓ 예 (Approve)
HTTP POST → http://[서버IP]:8001/api/persons/from-email
    ↓
CPM-XXXX 자동 생성 + 이메일 원문 저장
```

---

## Power Automate 설정 단계

### Step 1. 새 플로우 만들기
1. https://make.powerautomate.com 접속
2. [만들기] → [자동화된 클라우드 흐름]
3. 이름: `ICT PM 인원 자동 등록`
4. 트리거: **"새 이메일이 도착하는 경우 (Outlook)"** 선택

---

### Step 2. 트리거 설정 (새 이메일 도착)
- 받은 편지함만 감시: `받은 편지함`
- 필터 없음 (다음 단계에서 조건으로 필터링)

---

### Step 3. 조건 추가 — 투입/퇴소 이메일 판별
- [+ 새 단계] → [조건]
- 조건식:
  ```
  OR(
    contains(triggerOutputs()?['body/Subject'], '투입'),
    contains(triggerOutputs()?['body/Subject'], '퇴소'),
    contains(triggerOutputs()?['body/Body'], '투입 신청'),
    contains(triggerOutputs()?['body/Body'], '퇴소 통보')
  )
  ```
- [예인 경우] 분기로 이동

---

### Step 4. 승인 요청 전송 (예인 경우 분기)
- [+ 새 단계] → **"승인 시작 및 대기"**
- 승인 유형: `첫 번째 응답`
- 제목:
  ```
  [ICT PM] 인력 투입/퇴소 이메일 확인 요청
  ```
- 담당자: `본인 이메일 주소`
- 세부 정보:
  ```
  발신자: @{triggerOutputs()?['body/From']}
  제목: @{triggerOutputs()?['body/Subject']}
  수신 시간: @{triggerOutputs()?['body/DateTimeReceived']}

  이 이메일이 인력 투입 또는 퇴소 이메일입니까?
  [예]를 클릭하면 ICT PM 포탈에 자동 등록됩니다.
  ```

---

### Step 5. 승인 결과 조건 분기
- [+ 새 단계] → [조건]
- 조건: `승인 결과` = `Approve`
- [예인 경우] 분기로 이동

---

### Step 6. HTTP POST — 포탈에 인원 자동 생성 (예인 경우)
- [+ 새 단계] → **"HTTP"**
- 방법: `POST`
- URI: `http://[서버PC_IP]:8001/api/persons/from-email`
  - 서버 PC의 실제 IP로 교체 (예: `http://192.168.1.100:8001/api/persons/from-email`)
- 헤더:
  ```json
  {
    "Content-Type": "application/json"
  }
  ```
- 본문:
  ```json
  {
    "subject": "@{triggerOutputs()?['body/Subject']}",
    "body": "@{triggerOutputs()?['body/Body']}",
    "sender_name": "@{triggerOutputs()?['body/From']}",
    "sender_email": "@{triggerOutputs()?['body/From']}",
    "received_at": "@{triggerOutputs()?['body/DateTimeReceived']}",
    "email_type": "투입"
  }
  ```

> **참고**: `email_type`은 제목에 "퇴소"가 있으면 수동으로 "퇴소"로 변경하거나,
> 조건 분기를 추가해 동적으로 처리 가능.

---

### Step 7. 성공 알림 (선택)
- [+ 새 단계] → **"이메일 보내기 (Outlook)"**
- 받는 사람: 본인
- 제목: `[ICT PM] 인원 자동 등록 완료`
- 본문:
  ```
  다음 인원이 ICT PM 포탈에 자동 등록되었습니다.
  발신자: @{triggerOutputs()?['body/From']}
  제목: @{triggerOutputs()?['body/Subject']}

  포탈에서 확인: http://localhost:3000
  ```

---

## API 스펙 (참고)

### POST /api/persons/from-email

**Request Body:**
```json
{
  "subject": "협력사 인원 투입 신청 - 홍길동",
  "body": "이름: 홍길동\n회사: ABC주식회사\n소속: 개발팀\n...",
  "sender_name": "김담당",
  "sender_email": "manager@abc.co.kr",
  "received_at": "2026-03-30T09:00:00",
  "email_type": "투입"
}
```

**Response:**
```json
{
  "person": {
    "id": "CPM-0005",
    "basic_info": {
      "company": "ABC주식회사",
      "name": "홍길동",
      "source_email": { ... }
    },
    ...
  }
}
```

---

## 주의사항

- Power Automate에서 사내 서버(localhost)로 HTTP 호출 시 **On-premises Data Gateway** 설치 필요할 수 있음
- 사내망 PC에서 실행되는 포탈이면 Power Automate Desktop을 사용하는 것이 더 간단할 수 있음
- `email_type` 자동 판별 로직은 필요에 따라 고도화 가능
