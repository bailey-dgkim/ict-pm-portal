import React from 'react';

const AutoParsingDisplay = ({ fieldsStatus, confidence, fieldLabels = {} }) => {
  if (!fieldsStatus) return null;

  const extracted = Object.entries(fieldsStatus).filter(([, v]) => v === 'extracted');
  const missing = Object.entries(fieldsStatus).filter(([, v]) => v === 'missing');

  if (extracted.length === 0 && missing.length === 0) return null;

  const confidenceColor = confidence >= 70 ? '#3D8B6E' : confidence >= 40 ? '#A8780A' : '#C44B3D';
  const confidenceBg   = confidence >= 70
    ? 'rgba(61,139,110,0.08)'
    : confidence >= 40
    ? 'rgba(168,120,10,0.08)'
    : 'rgba(196,75,61,0.08)';
  const confidenceBorder = confidence >= 70
    ? 'rgba(61,139,110,0.25)'
    : confidence >= 40
    ? 'rgba(168,120,10,0.25)'
    : 'rgba(196,75,61,0.25)';

  return (
    <div style={{
      borderRadius: 6, padding: 12, marginBottom: 12,
      fontSize: 12, border: `1px solid ${confidenceBorder}`,
      backgroundColor: confidenceBg,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontWeight: 700, color: confidenceColor }}>
          파싱 결과 ({confidence}% 추출)
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 11 }}>
          <span style={{ color: '#3D8B6E' }}>추출됨 {extracted.length}개</span>
          <span style={{ color: '#C44B3D' }}>미추출 {missing.length}개</span>
        </div>
      </div>

      {/* 진행 바 */}
      <div style={{ height: 4, background: '#DDD8D0', borderRadius: 4, marginBottom: 8, overflow: 'hidden' }}>
        <div style={{ height: '100%', borderRadius: 4, width: `${confidence}%`, backgroundColor: confidenceColor, transition: 'width 0.3s' }} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {extracted.map(([k]) => (
          <span
            key={k}
            style={{
              padding: '2px 8px', borderRadius: 4, fontSize: 11,
              backgroundColor: 'rgba(61,139,110,0.12)', color: '#3D8B6E',
              border: '1px solid rgba(61,139,110,0.28)', fontWeight: 500,
            }}
          >
            {fieldLabels[k] || k}
          </span>
        ))}
        {missing.map(([k]) => (
          <span
            key={k}
            style={{
              padding: '2px 8px', borderRadius: 4, fontSize: 11,
              backgroundColor: '#EDE8E2', color: '#9B938C',
              border: '1px solid #DDD8D0',
            }}
          >
            {fieldLabels[k] || k}
          </span>
        ))}
      </div>

      {missing.length > 0 && (
        <p style={{ marginTop: 8, fontSize: 11, color: '#9B938C' }}>
          미추출 항목은 아래 폼에서 직접 입력해주세요.
        </p>
      )}
    </div>
  );
};

export default AutoParsingDisplay;
