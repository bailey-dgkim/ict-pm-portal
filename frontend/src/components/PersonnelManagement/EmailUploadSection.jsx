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

const EmailUploadSection = ({ personId, milestone, onParsed, label, hint }) => {
  const [emailText, setEmailText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [result, setResult] = useState(null);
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
      setOpen(false);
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
          background: result ? '#EDE8E2' : '#111009',
          color: result ? '#1A1716' : '#fff',
          cursor: 'pointer', userSelect: 'none',
          border: result ? '1px solid #DDD8D0' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>
            {result ? `${label || 'AI 자동 채움'} 완료 (${extractedCount}/${totalCount}개 항목)` : (label || 'AI 자동 채움')}
          </span>
          {result && (
            <span style={{
              fontSize: 11, padding: '2px 8px', borderRadius: 10, fontWeight: 600,
              background: isLLM ? '#DDD8D0' : '#F2EEE9',
              color: '#7A7470',
            }}>
              {isLLM ? 'AI 분석' : '패턴 매칭'}
            </span>
          )}
        </div>
        <span style={{ fontSize: 11, opacity: 0.7 }}>{open ? '▴ 닫기' : '▾ 펼치기'}</span>
      </div>

      {/* 본문 */}
      {open && (
        <div style={{
          border: '1px solid #DDD8D0', borderTop: 'none',
          borderRadius: '0 0 6px 6px', padding: 14, background: '#FAF8F5',
        }}>
          {!result && (
            <p style={{ fontSize: 12, color: '#7A7470', margin: '0 0 10px' }}>
              이메일 내용을 그대로 붙여넣으세요. AI가 항목을 추출합니다.<br />
              <span style={{ color: '#9B938C' }}>표 형태, 일반 텍스트, 혼합 형태 모두 가능합니다.</span>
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
              border: '1px solid #DDD8D0', resize: 'vertical',
              background: '#fff', outline: 'none', color: '#1A1716',
            }}
          />

          {error && (
            <div style={{
              marginTop: 8, padding: '8px 12px', borderRadius: 6,
              background: 'rgba(196,75,61,0.08)', border: '1px solid rgba(196,75,61,0.25)',
              fontSize: 12, color: '#C44B3D',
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
                background: parsing || !emailText.trim() ? '#C4BAB0' : '#111009',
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
                'AI가 읽고 채우기'
              )}
            </button>
            {(emailText || result) && (
              <button
                onClick={handleReset}
                style={{
                  padding: '8px 14px', fontSize: 12, borderRadius: 6,
                  border: '1px solid #DDD8D0', background: '#F2EEE9',
                  color: '#7A7470', cursor: 'pointer',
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
      border: '1px solid #DDD8D0', borderTop: 'none',
      borderRadius: '0 0 6px 6px', padding: '10px 14px', background: '#EDE8E2',
    }}>
      {extracted.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: missing.length > 0 ? 8 : 0 }}>
          {extracted.map(([key]) => {
            const lbl = FIELD_LABELS[key] || key;
            const val = extractedData[key] || '';
            return (
              <div key={key} style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: '#F2EEE9', borderRadius: 4, padding: '3px 8px',
                border: '1px solid #C8C2BA', fontSize: 11,
              }}>
                <span style={{ color: '#3D8B6E', fontWeight: 600 }}>{lbl}</span>
                <span style={{ color: '#7A7470', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {val}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {missing.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: '#9B938C' }}>미추출:</span>
          {missing.map(([key]) => (
            <span key={key} style={{
              fontSize: 11, padding: '2px 7px', borderRadius: 4,
              background: 'rgba(168,120,10,0.10)', border: '1px solid rgba(168,120,10,0.28)', color: '#A8780A',
            }}>
              {FIELD_LABELS[key] || key}
            </span>
          ))}
        </div>
      )}

      {hint && (
        <div style={{
          marginTop: 10, padding: '8px 12px', borderRadius: 6,
          background: 'rgba(168,120,10,0.08)', border: '1px solid rgba(168,120,10,0.25)',
          fontSize: 12, color: '#A8780A', fontWeight: 600,
        }}>
          {hint}
        </div>
      )}

      <button
        onClick={onReparse}
        style={{
          marginTop: 8, fontSize: 11, color: '#7A7470',
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
          textDecoration: 'underline',
        }}
      >
        다시 붙여넣기
      </button>
    </div>
  );
};

export default EmailUploadSection;
