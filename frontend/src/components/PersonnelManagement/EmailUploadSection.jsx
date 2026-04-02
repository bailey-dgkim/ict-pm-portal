import React, { useState } from 'react';
import { milestoneApi } from '../../api/personnelApi';

const FIELD_LABELS = {
  // MS1 (HKIM)
  name: '성명',
  company: '소속회사',
  phone: '연락처',
  email: '이메일',
  birth_date: '생년월일',
  position: '직급',
  department: '부서',
  // MS2 (출입증)
  gender: '성별',
  nationality: '국적',
  // MS3 (SRMS)
  company_name: '회사명',
  external_email: '외부이메일',
};

/**
 * 이메일 내용 붙여넣기 → Claude가 읽고 이해 → 폼 자동 채움
 */
const EmailUploadSection = ({ personId, milestone, onParsed, label, hint }) => {
  const [emailText, setEmailText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [result, setResult] = useState(null); // { extracted_data, fields_status, parse_mode }
  const [error, setError] = useState('');
  const [open, setOpen] = useState(true);

  const handleParse = async () => {
    if (!emailText.trim()) { setError('이메일 내용을 붙여넣어 주세요.'); return; }
    setParsing(true);
    setError('');
    setResult(null);
    try {
      const res = await milestoneApi.parseEmail(personId, emailText, milestone);
      const { extracted_data, fields_status, parse_mode, confidence, not_personnel } = res.data;
      if (not_personnel) {
        setError('협력사 인원 정보 이메일이 아닌 것 같습니다. 다른 이메일을 붙여넣어 주세요.');
        return;
      }
      setResult({ extracted_data, fields_status, parse_mode, confidence });
      if (onParsed) onParsed(extracted_data, fields_status, confidence);
      setOpen(false); // 파싱 완료 후 접기
    } catch (e) {
      setError(e.response?.data?.detail || e.message || '파싱 오류');
    } finally {
      setParsing(false);
    }
  };

  const handleReset = () => {
    setEmailText('');
    setResult(null);
    setError('');
    setOpen(true);
  };

  const isLLM = result?.parse_mode === 'llm';
  const extractedCount = result
    ? Object.values(result.fields_status).filter(v => v === 'extracted').length
    : 0;
  const totalCount = result
    ? Object.keys(result.fields_status).length
    : 0;

  return (
    <div style={{ marginBottom: 16 }}>
      {/* 헤더 */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px', borderRadius: open ? '6px 6px 0 0' : 6,
          background: result ? '#EBF5FB' : '#1F4E78',
          color: result ? '#1F4E78' : '#fff',
          cursor: 'pointer', userSelect: 'none',
          border: result ? '1px solid #AED6F1' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>{result ? '✅' : '✨'}</span>
          <span style={{ fontSize: 13, fontWeight: 700 }}>
            {result ? `${label || 'AI 자동 채움'} 완료 (${extractedCount}/${totalCount}개 항목)` : (label || 'AI 자동 채움')}
          </span>
          {result && (
            <span style={{
              fontSize: 11, padding: '2px 8px', borderRadius: 10, fontWeight: 600,
              background: isLLM ? '#D5F5E3' : '#FEF9E7',
              color: isLLM ? '#1E8449' : '#9A7D0A',
            }}>
              {isLLM ? '🤖 AI 분석' : '📐 패턴 매칭'}
            </span>
          )}
        </div>
        <span style={{ fontSize: 11, opacity: 0.8 }}>{open ? '▴ 닫기' : '▾ 펼치기'}</span>
      </div>

      {/* 본문 */}
      {open && (
        <div style={{
          border: '1px solid #D0D7DE', borderTop: 'none',
          borderRadius: '0 0 6px 6px', padding: 14, background: '#FAFBFC',
        }}>
          {!result && (
            <p style={{ fontSize: 12, color: '#57606A', margin: '0 0 10px' }}>
              {hint
                ? <>이메일 내용을 그대로 붙여넣으세요. AI가 항목을 추출합니다.<br /><span style={{ color: '#888' }}>표 형태, 일반 텍스트, 혼합 형태 모두 가능합니다.</span></>
                : <>이메일 내용을 그대로 붙여넣으세요. AI가 읽고 아래 폼을 자동으로 채워드립니다.<br /><span style={{ color: '#888' }}>표 형태, 일반 텍스트, 혼합 형태 모두 가능합니다.</span></>
              }
            </p>
          )}

          <textarea
            value={emailText}
            onChange={e => setEmailText(e.target.value)}
            placeholder={
              '이메일 내용을 여기에 붙여넣으세요.\n\n예시 (표 형태):\n회사명 | (주)플래티어\n성명   | 홍길동\n직급   | 대리\n연락처 | 010-1234-5678\n이메일 | hong@example.com\n생년월일 | 1990-05-15\n\n예시 (텍스트 형태):\n안녕하세요. 이번에 투입되는 홍길동 대리(플래티어, 010-1234-5678)입니다.'
            }
            rows={result ? 4 : 9}
            style={{
              width: '100%', boxSizing: 'border-box',
              fontSize: 12, fontFamily: 'monospace',
              padding: '10px 12px', borderRadius: 6,
              border: '1px solid #D0D7DE', resize: 'vertical',
              background: '#fff', outline: 'none',
            }}
          />

          {error && (
            <div style={{
              marginTop: 8, padding: '8px 12px', borderRadius: 6,
              background: '#FFEBE9', border: '1px solid #FFCECB',
              fontSize: 12, color: '#D1242F',
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button
              onClick={handleParse}
              disabled={parsing || !emailText.trim()}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 20px', fontSize: 13, fontWeight: 700,
                color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer',
                background: parsing || !emailText.trim() ? '#999' : '#1F4E78',
                transition: 'background 150ms',
              }}
            >
              {parsing ? (
                <>
                  <span style={{
                    width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#fff', borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite', display: 'inline-block',
                  }} />
                  AI가 읽는 중...
                </>
              ) : (
                '✨ AI가 읽고 채우기'
              )}
            </button>
            {(emailText || result) && (
              <button
                onClick={handleReset}
                style={{
                  padding: '8px 14px', fontSize: 12, borderRadius: 6,
                  border: '1px solid #D0D7DE', background: '#fff',
                  color: '#57606A', cursor: 'pointer',
                }}
              >
                초기화
              </button>
            )}
          </div>
        </div>
      )}

      {/* 결과 요약 (접힌 상태에서 표시) */}
      {result && !open && (
        <ResultSummary
          fieldsStatus={result.fields_status}
          extractedData={result.extracted_data}
          isLLM={isLLM}
          hint={hint}
          onReparse={() => setOpen(true)}
        />
      )}
    </div>
  );
};

const ResultSummary = ({ fieldsStatus, extractedData, isLLM, hint, onReparse }) => {
  const fields = Object.entries(fieldsStatus);
  const extracted = fields.filter(([, v]) => v === 'extracted');
  const missing = fields.filter(([, v]) => v === 'missing');

  return (
    <div style={{
      border: '1px solid #AED6F1', borderTop: 'none',
      borderRadius: '0 0 6px 6px', padding: '10px 14px', background: '#EBF5FB',
    }}>
      {/* 채워진 항목 */}
      {extracted.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: missing.length > 0 ? 8 : 0 }}>
          {extracted.map(([key]) => {
            const label = FIELD_LABELS[key] || key;
            const val = extractedData[key] || '';
            return (
              <div key={key} style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: '#D5F5E3', borderRadius: 4, padding: '3px 8px',
                border: '1px solid #A9DFBF', fontSize: 11,
              }}>
                <span style={{ color: '#1E8449', fontWeight: 600 }}>{label}</span>
                <span style={{ color: '#555', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {val}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* 못 찾은 항목 */}
      {missing.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#888' }}>미추출:</span>
          {missing.map(([key]) => (
            <span key={key} style={{
              fontSize: 11, padding: '2px 7px', borderRadius: 4,
              background: '#FFF8C5', border: '1px solid #F0C040', color: '#7D4E00',
            }}>
              {FIELD_LABELS[key] || key}
            </span>
          ))}
        </div>
      )}

      {hint && (
        <div style={{
          marginTop: 10, padding: '8px 12px', borderRadius: 6,
          background: '#FFF9C4', border: '1px solid #F0C040',
          fontSize: 12, color: '#7D4E00', fontWeight: 600,
        }}>
          ✏️ {hint}
        </div>
      )}

      <button
        onClick={onReparse}
        style={{
          marginTop: 8, fontSize: 11, color: '#0969DA',
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
        }}
      >
        ↩ 다시 붙여넣기
      </button>
    </div>
  );
};

export default EmailUploadSection;
