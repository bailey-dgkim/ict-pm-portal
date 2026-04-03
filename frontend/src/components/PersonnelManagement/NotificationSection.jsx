import React, { useState, useEffect } from 'react';
import { milestoneApi } from '../../api/personnelApi';

const DRAFT_KEY_FN = (personId) => `pm_draft_${personId}_2_3`;

const NotificationSection = ({ personId, personData, onComplete }) => {
  const DRAFT_KEY = DRAFT_KEY_FN(personId);
  const draft = React.useMemo(() => {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || null; } catch { return null; }
  }, [DRAFT_KEY]);

  const m2s3 = personData?.full_data?.milestone_2_access_card?.step_3 || {};
  const [itEmail, setItEmail] = useState(process.env.REACT_APP_IT_EMAIL || 'it-team@company.com');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);
  const [cardNumber, setCardNumber] = useState(draft?.cardNumber || m2s3.access_card_number || '');
  const [itReply, setItReply] = useState(draft?.itReply || m2s3.it_email_reply || '');
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ cardNumber, itReply }));
  }, [cardNumber, itReply, DRAFT_KEY]);
  const alreadySent = m2s3.notification_sent;
  const bi = personData?.full_data?.basic_info || {};

  const handleSend = async () => {
    setSending(true);
    setError('');
    try {
      const res = await milestoneApi.sendNotification(personId, {
        recipient_email: itEmail,
        person_name: bi.name || '',
        company: bi.company || '',
      });
      setSendResult(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  const handleComplete = async () => {
    if (!cardNumber.trim()) {
      setError('출입증 번호를 입력하세요.');
      return;
    }
    setCompleting(true);
    setError('');
    try {
      const res = await milestoneApi.updateM2S3(personId, {
        access_card_number: cardNumber.trim(),
        it_email_reply: itReply,
      });
      localStorage.removeItem(DRAFT_KEY);
      if (onComplete) onComplete(res.data.person);
    } catch (e) {
      setError(e.message);
    } finally {
      setCompleting(false);
    }
  };

  const isDone = alreadySent || sendResult?.success;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Step A: IT팀 이메일 발송 */}
      <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 8, padding: 16 }}>
        <h3 style={{ fontWeight: 700, fontSize: 13, color: '#1A1716', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            width: 22, height: 22, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: 'white',
            backgroundColor: isDone ? '#3D8B6E' : '#111009',
          }}>
            {isDone ? '✓' : '1'}
          </span>
          IT팀 발급 완료 통지 이메일 발송
        </h3>

        {alreadySent && (
          <div style={{
            background: 'rgba(61,139,110,0.08)', border: '1px solid rgba(61,139,110,0.25)',
            borderRadius: 6, padding: '8px 12px', marginBottom: 12,
            fontSize: 12, color: '#3D8B6E',
          }}>
            이미 발송됨 ({m2s3.notification_date})
          </div>
        )}

        <div style={{ marginBottom: 12 }}>
          <label className="form-label">IT팀 수신 이메일</label>
          <input
            type="email"
            className="form-input"
            value={itEmail}
            onChange={e => setItEmail(e.target.value)}
            placeholder="it-team@company.com"
          />
        </div>

        <div style={{ background: '#EDE8E2', border: '1px solid #DDD8D0', borderRadius: 6, padding: 12, marginBottom: 12, fontSize: 12, color: '#7A7470' }}>
          <p style={{ fontWeight: 600, marginBottom: 4, margin: '0 0 4px' }}>발송될 이메일 내용 미리보기:</p>
          <p style={{ margin: '2px 0' }}>제목: [출입증 발급 완료] {bi.company || '(회사명)'} {bi.name || '(이름)'} - IT 세팅 요청</p>
          <p style={{ margin: '2px 0' }}>수신: {itEmail}</p>
          <p style={{ margin: '2px 0' }}>내용: 협력사 인원 정보 및 출입 허가 정보 포함</p>
        </div>

        <button
          onClick={handleSend}
          disabled={sending}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 16px', fontSize: 13, fontWeight: 600, color: 'white',
            border: 'none', borderRadius: 6, cursor: sending ? 'not-allowed' : 'pointer',
            backgroundColor: sending ? '#C4BAB0' : isDone ? '#3D8B6E' : '#111009',
            transition: 'background 0.15s',
            fontFamily: 'inherit',
          }}
        >
          {sending ? (
            <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> 발송 중...</>
          ) : isDone ? (
            '발송 완료 (재발송)'
          ) : (
            'IT팀 이메일 발송'
          )}
        </button>

        {sendResult && (
          <div style={{
            marginTop: 8, padding: '8px 12px', borderRadius: 6, fontSize: 12,
            background: sendResult.success ? 'rgba(61,139,110,0.08)' : 'rgba(196,75,61,0.08)',
            border: `1px solid ${sendResult.success ? 'rgba(61,139,110,0.25)' : 'rgba(196,75,61,0.25)'}`,
            color: sendResult.success ? '#3D8B6E' : '#C44B3D',
          }}>
            {sendResult.message}
            {sendResult.mock && <span style={{ marginLeft: 6, color: '#A8780A' }}>(테스트 모드)</span>}
          </div>
        )}
      </div>

      {/* Step B: 출입증 번호 입력 */}
      <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 8, padding: 16 }}>
        <h3 style={{ fontWeight: 700, fontSize: 13, color: '#1A1716', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            width: 22, height: 22, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700, color: 'white', backgroundColor: '#111009',
          }}>
            2
          </span>
          IT팀 회신 확인 & 출입증 번호 입력
        </h3>

        <div style={{
          background: '#EDE8E2', border: '1px solid #DDD8D0', borderRadius: 6,
          padding: '8px 12px', marginBottom: 12, fontSize: 12, color: '#7A7470',
        }}>
          IT팀으로부터 회신을 받은 후 출입증 번호를 입력하고 완료 처리하세요.
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="form-label required">출입증 번호</label>
          <input
            className="form-input"
            value={cardNumber}
            onChange={e => setCardNumber(e.target.value)}
            placeholder="예: ACC-2024-001234"
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label className="form-label">IT팀 회신 내용 (선택)</label>
          <textarea
            className="form-input"
            rows={2}
            value={itReply}
            onChange={e => setItReply(e.target.value)}
            placeholder="IT팀 회신 내용 또는 메모"
          />
        </div>

        {error && <p style={{ color: '#C44B3D', fontSize: 12, marginBottom: 8 }}>{error}</p>}

        <button
          onClick={handleComplete}
          disabled={completing || !cardNumber.trim()}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 16px', fontSize: 13, fontWeight: 600, color: 'white',
            border: 'none', borderRadius: 6,
            cursor: completing || !cardNumber.trim() ? 'not-allowed' : 'pointer',
            backgroundColor: completing || !cardNumber.trim() ? '#C4BAB0' : '#111009',
            transition: 'background 0.15s',
            fontFamily: 'inherit',
          }}
        >
          {completing ? (
            <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> 저장 중...</>
          ) : (
            '출입증 발급 완료'
          )}
        </button>
      </div>
    </div>
  );
};

export default NotificationSection;
