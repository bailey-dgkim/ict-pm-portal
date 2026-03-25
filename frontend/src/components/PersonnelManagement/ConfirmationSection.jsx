import React from 'react';

/**
 * Y/N 확인 질문 컴포넌트.
 * Props:
 *   question: string
 *   description?: string
 *   value: boolean | null
 *   onChange: (bool) => void
 *   yesLabel?: string
 *   noLabel?: string
 *   noBlocked?: boolean  - N 선택 불가
 *   noBlockedMessage?: string
 *   icon?: string
 */
const ConfirmationSection = ({
  question,
  description,
  value,
  onChange,
  yesLabel = '예 (Y)',
  noLabel = '아니오 (N)',
  noBlocked = false,
  noBlockedMessage = 'N은 선택할 수 없습니다. 해당 절차를 먼저 완료해주세요.',
  icon = '❓',
}) => {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-6 max-w-xl mx-auto">
      {/* 질문 */}
      <div className="text-center mb-6">
        <div className="text-5xl mb-3">{icon}</div>
        <h2 className="text-base font-bold text-gray-800 mb-2">{question}</h2>
        {description && (
          <p className="text-sm text-gray-500">{description}</p>
        )}
      </div>

      {/* Y/N 버튼 */}
      <div className="flex gap-4">
        {/* Y 버튼 */}
        <button
          onClick={() => onChange && onChange(true)}
          className="flex-1 py-4 rounded-lg border-2 transition-all text-center"
          style={{
            backgroundColor: value === true ? '#2ECC71' : 'white',
            borderColor: value === true ? '#27AE60' : '#DDD',
            color: value === true ? 'white' : '#555',
          }}
        >
          <div className="text-2xl mb-1">✅</div>
          <div className="font-bold text-sm">{yesLabel}</div>
        </button>

        {/* N 버튼 */}
        <button
          onClick={() => {
            if (noBlocked) return;
            onChange && onChange(false);
          }}
          disabled={noBlocked}
          className="flex-1 py-4 rounded-lg border-2 transition-all text-center"
          style={{
            backgroundColor: value === false ? '#E74C3C' : noBlocked ? '#F8F8F8' : 'white',
            borderColor: value === false ? '#C0392B' : noBlocked ? '#EEE' : '#DDD',
            color: value === false ? 'white' : noBlocked ? '#CCC' : '#555',
            cursor: noBlocked ? 'not-allowed' : 'pointer',
          }}
        >
          <div className="text-2xl mb-1">{noBlocked ? '🚫' : '❌'}</div>
          <div className="font-bold text-sm">{noLabel}</div>
        </button>
      </div>

      {/* N 선택 차단 메시지 */}
      {noBlocked && (
        <div className="mt-4 text-xs text-orange-700 bg-orange-50 border border-orange-200 rounded p-3">
          🚫 {noBlockedMessage}
        </div>
      )}

      {/* 선택 결과 */}
      {value === true && (
        <div className="mt-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded p-3 text-center font-bold">
          ✅ 확인되었습니다. "다음" 버튼을 눌러 진행하세요.
        </div>
      )}
      {value === false && !noBlocked && (
        <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3 text-center">
          ❌ 해당 절차를 먼저 완료한 후 다시 시도해주세요.
        </div>
      )}
    </div>
  );
};

export default ConfirmationSection;
