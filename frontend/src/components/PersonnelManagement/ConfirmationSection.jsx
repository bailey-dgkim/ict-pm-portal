import React from 'react';

const ConfirmationSection = ({
  question,
  description,
  value,
  onChange,
  yesLabel = '예 (Y)',
  noLabel = '아니오 (N)',
  noBlocked = false,
  noBlockedMessage = 'N은 선택할 수 없습니다. 해당 절차를 먼저 완료해주세요.',
  icon = '?',
}) => {
  return (
    <div style={{
      background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 8,
      padding: 24, maxWidth: 480, margin: '0 auto',
    }}>
      {/* 질문 */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>{icon}</div>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: '#1A1716', marginBottom: 8, margin: '0 0 8px' }}>{question}</h2>
        {description && (
          <p style={{ fontSize: 13, color: '#9B938C', margin: 0, lineHeight: 1.6 }}>{description}</p>
        )}
      </div>

      {/* Y/N 버튼 */}
      <div style={{ display: 'flex', gap: 12 }}>
        {/* Y 버튼 */}
        <button
          onClick={() => onChange && onChange(true)}
          style={{
            flex: 1, padding: '16px 12px', borderRadius: 8, border: '2px solid',
            cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s',
            backgroundColor: value === true ? '#111009' : '#FAF8F5',
            borderColor: value === true ? '#111009' : '#DDD8D0',
            color: value === true ? 'white' : '#3D3935',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700 }}>{yesLabel}</div>
        </button>

        {/* N 버튼 */}
        <button
          onClick={() => {
            if (noBlocked) return;
            onChange && onChange(false);
          }}
          disabled={noBlocked}
          style={{
            flex: 1, padding: '16px 12px', borderRadius: 8, border: '2px solid',
            cursor: noBlocked ? 'not-allowed' : 'pointer', textAlign: 'center', transition: 'all 0.15s',
            backgroundColor: value === false ? '#7A7470' : noBlocked ? '#EDE8E2' : '#FAF8F5',
            borderColor: value === false ? '#7A7470' : noBlocked ? '#DDD8D0' : '#DDD8D0',
            color: value === false ? 'white' : noBlocked ? '#C4BAB0' : '#3D3935',
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700 }}>{noLabel}</div>
        </button>
      </div>

      {/* N 선택 차단 메시지 */}
      {noBlocked && (
        <div style={{
          marginTop: 12, fontSize: 12, color: '#A8780A',
          background: 'rgba(168,120,10,0.08)', border: '1px solid rgba(168,120,10,0.25)',
          borderRadius: 6, padding: '8px 12px',
        }}>
          {noBlockedMessage}
        </div>
      )}

      {/* 선택 결과 */}
      {value === true && (
        <div style={{
          marginTop: 12, fontSize: 13, color: '#3D8B6E',
          background: 'rgba(61,139,110,0.08)', border: '1px solid rgba(61,139,110,0.25)',
          borderRadius: 6, padding: '10px 14px', textAlign: 'center', fontWeight: 600,
        }}>
          확인되었습니다. "다음" 버튼을 눌러 진행하세요.
        </div>
      )}
      {value === false && !noBlocked && (
        <div style={{
          marginTop: 12, fontSize: 13, color: '#C44B3D',
          background: 'rgba(196,75,61,0.08)', border: '1px solid rgba(196,75,61,0.25)',
          borderRadius: 6, padding: '10px 14px', textAlign: 'center',
        }}>
          해당 절차를 먼저 완료한 후 다시 시도해주세요.
        </div>
      )}
    </div>
  );
};

export default ConfirmationSection;
