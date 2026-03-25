import React, { useState } from 'react';
import { milestoneApi } from '../../api/personnelApi';

/**
 * DM 이메일 텍스트 붙여넣기 → 자동 파싱 컴포넌트.
 * Props:
 *   personId, milestone, onParsed(extractedData, fieldsStatus, confidence)
 */
const EmailUploadSection = ({ personId, milestone, onParsed }) => {
  const [emailText, setEmailText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseResult, setParseResult] = useState(null);
  const [error, setError] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const handleParse = async () => {
    if (!emailText.trim()) {
      setError('이메일 내용을 입력하세요.');
      return;
    }
    setParsing(true);
    setError('');
    setParseResult(null);
    try {
      const res = await milestoneApi.parseEmail(personId, emailText, milestone);
      const { extracted_data, confidence, fields_status } = res.data;
      setParseResult({ extracted_data, confidence, fields_status });
      if (onParsed) onParsed(extracted_data, fields_status, confidence);
      setCollapsed(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setParsing(false);
    }
  };

  const handleClear = () => {
    setEmailText('');
    setParseResult(null);
    setError('');
    setCollapsed(false);
  };

  const confidenceColor = (c) => {
    if (c >= 70) return '#2ECC71';
    if (c >= 40) return '#F39C12';
    return '#E74C3C';
  };

  return (
    <div className="mb-4">
      <div
        className="flex items-center justify-between px-3 py-2 rounded-t cursor-pointer select-none"
        style={{ backgroundColor: collapsed ? '#EBF4FF' : '#1F4E78', color: collapsed ? '#1F4E78' : 'white' }}
        onClick={() => setCollapsed(c => !c)}
      >
        <div className="flex items-center gap-2">
          <span>📧</span>
          <span className="text-sm font-bold">DM 이메일 자동 파싱</span>
          {parseResult && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-bold"
              style={{ backgroundColor: confidenceColor(parseResult.confidence), color: 'white' }}
            >
              {parseResult.confidence}% 추출
            </span>
          )}
        </div>
        <span style={{ fontSize: 12 }}>{collapsed ? '▾ 펼치기' : '▴ 닫기'}</span>
      </div>

      {!collapsed && (
        <div className="border border-gray-200 border-t-0 rounded-b p-3 bg-gray-50">
          <p className="text-xs text-gray-500 mb-2">
            DM 이메일 내용을 아래에 붙여넣으면 자동으로 필드를 채워드립니다.
          </p>
          <textarea
            value={emailText}
            onChange={e => setEmailText(e.target.value)}
            placeholder={'이메일 내용을 여기에 붙여넣으세요.\n\n예시:\n이름: 홍길동\n소속: ABC회사\n연락처: 010-1234-5678\n이메일: hong@abc.com\n생년월일: 1990-01-15\n직급: 대리'}
            className="form-input text-xs"
            rows={8}
            style={{ fontFamily: 'monospace', resize: 'vertical' }}
          />
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}

          <div className="flex gap-2 mt-2">
            <button
              onClick={handleParse}
              disabled={parsing || !emailText.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs text-white rounded transition-colors"
              style={{ backgroundColor: parsing || !emailText.trim() ? '#999' : '#1F4E78' }}
            >
              {parsing ? (
                <>
                  <div className="spinner" style={{ width: 12, height: 12, borderWidth: 2 }} />
                  파싱 중...
                </>
              ) : (
                <>✨ 자동 파싱</>
              )}
            </button>
            {emailText && (
              <button
                onClick={handleClear}
                className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-100"
              >
                초기화
              </button>
            )}
          </div>
        </div>
      )}

      {/* 파싱 결과 요약 (collapsed 상태에서도 표시) */}
      {parseResult && collapsed && (
        <div className="border border-blue-200 border-t-0 rounded-b px-3 py-2 bg-blue-50 flex items-center justify-between">
          <span className="text-xs text-blue-700">
            ✅ {parseResult.fields_status &&
              Object.values(parseResult.fields_status).filter(v => v === 'extracted').length
            }개 필드 자동 추출 완료
          </span>
          <button
            onClick={() => { setCollapsed(false); }}
            className="text-xs text-blue-600 hover:underline"
          >
            다시 파싱
          </button>
        </div>
      )}
    </div>
  );
};

export default EmailUploadSection;
