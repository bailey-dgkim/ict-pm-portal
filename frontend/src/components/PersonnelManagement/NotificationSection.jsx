import React, { useState } from 'react';
import { milestoneApi } from '../../api/personnelApi';

/**
 * IT팀 발급 완료 통지 + 출입증 번호 입력 컴포넌트.
 */
const NotificationSection = ({ personId, personData, onComplete }) => {
  const [itEmail, setItEmail] = useState(process.env.REACT_APP_IT_EMAIL || 'it-team@company.com');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);
  const [cardNumber, setCardNumber] = useState('');
  const [itReply, setItReply] = useState('');
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');

  const m2s3 = personData?.full_data?.milestone_2_access_card?.step_3 || {};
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
      if (onComplete) onComplete(res.data.person);
    } catch (e) {
      setError(e.message);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Step A: IT팀 이메일 발송 */}
      <div className="bg-white border border-gray-200 rounded-md p-4">
        <h3 className="font-bold text-sm text-gray-700 mb-3 flex items-center gap-2">
          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white ${alreadySent || sendResult?.success ? 'bg-green-500' : 'bg-blue-500'}`}>
            {alreadySent || sendResult?.success ? '✓' : '1'}
          </span>
          IT팀 발급 완료 통지 이메일 발송
        </h3>

        {alreadySent && (
          <div className="bg-green-50 border border-green-200 rounded p-2 mb-3 text-xs text-green-700">
            ✅ 이미 발송됨 ({m2s3.notification_date})
          </div>
        )}

        <div className="mb-3">
          <label className="form-label">IT팀 수신 이메일</label>
          <input
            type="email"
            className="form-input"
            value={itEmail}
            onChange={e => setItEmail(e.target.value)}
            placeholder="it-team@company.com"
          />
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded p-3 mb-3 text-xs text-gray-600">
          <p className="font-bold mb-1">발송될 이메일 내용 미리보기:</p>
          <p>📌 제목: [출입증 발급 완료] {bi.company || '(회사명)'} {bi.name || '(이름)'} - IT 세팅 요청</p>
          <p>📎 수신: {itEmail}</p>
          <p>📝 내용: 협력사 인원 정보 및 출입 허가 정보 포함</p>
        </div>

        <button
          onClick={handleSend}
          disabled={sending}
          className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded transition-colors"
          style={{ backgroundColor: sending ? '#999' : sendResult?.success || alreadySent ? '#27AE60' : '#1F4E78' }}
        >
          {sending ? (
            <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> 발송 중...</>
          ) : sendResult?.success || alreadySent ? (
            '✅ 발송 완료 (재발송)'
          ) : (
            '📧 IT팀 이메일 발송'
          )}
        </button>

        {sendResult && (
          <div className={`mt-2 p-2 rounded text-xs border ${sendResult.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {sendResult.message}
            {sendResult.mock && <span className="ml-1 text-orange-600">(테스트 모드)</span>}
          </div>
        )}
      </div>

      {/* Step B: 출입증 번호 입력 */}
      <div className="bg-white border border-gray-200 rounded-md p-4">
        <h3 className="font-bold text-sm text-gray-700 mb-3 flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-xs font-bold text-white">2</span>
          IT팀 회신 확인 & 출입증 번호 입력
        </h3>

        <div className="bg-blue-50 border border-blue-200 rounded p-2 mb-3 text-xs text-blue-700">
          📬 IT팀으로부터 회신을 받은 후 출입증 번호를 입력하고 완료 처리하세요.
        </div>

        <div className="mb-3">
          <label className="form-label required">출입증 번호</label>
          <input
            className="form-input"
            value={cardNumber || m2s3.access_card_number || ''}
            onChange={e => setCardNumber(e.target.value)}
            placeholder="예: ACC-2024-001234"
          />
        </div>

        <div className="mb-3">
          <label className="form-label">IT팀 회신 내용 (선택)</label>
          <textarea
            className="form-input"
            rows={2}
            value={itReply || m2s3.it_email_reply || ''}
            onChange={e => setItReply(e.target.value)}
            placeholder="IT팀 회신 내용 또는 메모"
          />
        </div>

        {error && <p className="text-red-500 text-xs mb-2">{error}</p>}

        <button
          onClick={handleComplete}
          disabled={completing || !cardNumber.trim()}
          className="flex items-center gap-2 px-4 py-2 text-sm text-white rounded transition-colors"
          style={{ backgroundColor: completing || !cardNumber.trim() ? '#999' : '#2ECC71' }}
        >
          {completing ? (
            <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> 저장 중...</>
          ) : (
            '✅ 출입증 발급 완료'
          )}
        </button>
      </div>
    </div>
  );
};

export default NotificationSection;
