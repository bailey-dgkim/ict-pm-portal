import React from 'react';

/**
 * 자동 파싱된 필드 상태를 시각적으로 표시.
 * Props: fieldsStatus { fieldName: 'extracted' | 'missing' }
 *        confidence (number)
 *        fieldLabels { fieldName: '한국어 라벨' }
 */
const AutoParsingDisplay = ({ fieldsStatus, confidence, fieldLabels = {} }) => {
  if (!fieldsStatus) return null;

  const extracted = Object.entries(fieldsStatus).filter(([, v]) => v === 'extracted');
  const missing = Object.entries(fieldsStatus).filter(([, v]) => v === 'missing');

  if (extracted.length === 0 && missing.length === 0) return null;

  const confidenceColor = confidence >= 70 ? '#2ECC71' : confidence >= 40 ? '#F39C12' : '#E74C3C';
  const confidenceBg = confidence >= 70 ? '#EAFAF1' : confidence >= 40 ? '#FEF9E7' : '#FDEDEC';

  return (
    <div
      className="rounded p-3 mb-3 text-xs border"
      style={{ backgroundColor: confidenceBg, borderColor: confidenceColor }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold" style={{ color: confidenceColor }}>
          📊 파싱 결과 ({confidence}% 추출)
        </span>
        <div className="flex items-center gap-3">
          <span className="text-green-700">✅ 추출됨 {extracted.length}개</span>
          <span className="text-red-500">❌ 미추출 {missing.length}개</span>
        </div>
      </div>

      {/* 진행 바 */}
      <div className="h-1.5 bg-white rounded-full mb-2 overflow-hidden border border-gray-200">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${confidence}%`, backgroundColor: confidenceColor }}
        />
      </div>

      <div className="flex flex-wrap gap-1">
        {extracted.map(([k]) => (
          <span
            key={k}
            className="px-1.5 py-0.5 rounded text-green-700 font-medium"
            style={{ backgroundColor: '#D5F5E3', fontSize: 11 }}
          >
            ✓ {fieldLabels[k] || k}
          </span>
        ))}
        {missing.map(([k]) => (
          <span
            key={k}
            className="px-1.5 py-0.5 rounded text-red-600"
            style={{ backgroundColor: '#FADBD8', fontSize: 11 }}
          >
            ✗ {fieldLabels[k] || k}
          </span>
        ))}
      </div>

      {missing.length > 0 && (
        <p className="mt-2 text-gray-500" style={{ fontSize: 11 }}>
          ℹ️ 미추출 항목은 아래 폼에서 직접 입력해주세요.
        </p>
      )}
    </div>
  );
};

export default AutoParsingDisplay;
