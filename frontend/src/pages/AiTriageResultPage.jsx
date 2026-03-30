import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { aiTriageApi } from '../api/aiTriageApi';

const RISK_STYLE = {
  High:   { bg: '#fdf2f2', border: '#e74c3c', text: '#c0392b', badge: '#e74c3c' },
  Medium: { bg: '#fffbf0', border: '#f39c12', text: '#d68910', badge: '#f39c12' },
  Low:    { bg: '#f0fdf4', border: '#27ae60', text: '#1e8449', badge: '#27ae60' },
};

const AI_TYPE_LABELS = {
  classification: '분류', extraction: '추출', recommendation: '추천',
  llm: '생성(LLM)', anomaly: '이상탐지', prediction: '예측',
  rag: '사내지식Q&A(RAG)',
};

// ── 복사 버튼이 있는 카드 ──────────────────────────────────────────────────────
const ResultCard = ({ title, icon, children, textToCopy }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(typeof textToCopy === 'string' ? textToCopy : '').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontWeight: 800, fontSize: 14, color: '#1F4E78' }}>
          {icon} {title}
        </div>
        {textToCopy && (
          <button
            onClick={handleCopy}
            style={{
              padding: '4px 10px',
              border: '1px solid #ddd',
              borderRadius: 4,
              background: copied ? '#e8f8f0' : 'white',
              color: copied ? '#27ae60' : '#666',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            {copied ? '✓ 복사됨' : '복사'}
          </button>
        )}
      </div>
      {children}
    </div>
  );
};

const PreText = ({ text }) => (
  <pre style={{
    margin: 0,
    fontSize: 12,
    lineHeight: 1.7,
    color: '#333',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    background: '#f8f9fa',
    borderRadius: 6,
    padding: '12px 14px',
    fontFamily: 'Malgun Gothic, 맑은 고딕, monospace',
  }}>
    {text}
  </pre>
);

// ── 메인 결과 페이지 ──────────────────────────────────────────────────────────
const AiTriageResultPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiTriageApi.getById(id).then(res => {
      setItem(res.data.item);
    }).catch(() => navigate('/ai-triage')).finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '80px 0', color: '#999' }}>로딩 중...</div>;
  }

  if (!item) return null;

  const result = item.result || {};
  const riskLevel = result.risk_level || 'Low';
  const riskStyle = RISK_STYLE[riskLevel] || RISK_STYLE.Low;
  const isHigh = riskLevel === 'High';

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#1F4E78' }}>{item.title}</div>
          <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
            {item.created_at?.slice(0, 10)} · rule v{result.rule_version}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary" onClick={() => navigate('/ai-triage')} style={{ fontSize: 12 }}>
            ← 목록
          </button>
          <button
            className="btn-secondary"
            onClick={() => navigate(`/ai-triage/${id}/edit`)}
            style={{ fontSize: 12 }}
          >
            수정
          </button>
        </div>
      </div>

      {/* High 리스크 경고 배너 */}
      {isHigh && (
        <div style={{
          background: riskStyle.bg,
          border: `1.5px solid ${riskStyle.border}`,
          borderRadius: 8,
          padding: '14px 18px',
          display: 'flex',
          gap: 12,
          alignItems: 'flex-start',
        }}>
          <span style={{ fontSize: 22, flexShrink: 0 }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 800, color: riskStyle.text, fontSize: 14, marginBottom: 4 }}>
              High 리스크 — 필수 통제장치 확인 후 진행하세요
            </div>
            <div style={{ fontSize: 12, color: riskStyle.text }}>{result.risk_rationale}</div>
          </div>
        </div>
      )}

      {/* 카드 1: 요약 */}
      <ResultCard title="요약" icon="📋" textToCopy={
        `제목: ${item.title}\n리스크: ${riskLevel}\n근거: ${result.risk_rationale}\nAI 유형: ${(result.ai_types || []).map(t => AI_TYPE_LABELS[t] || t).join(', ')}`
      }>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ fontSize: 12, color: '#888', width: 70 }}>리스크 등급</div>
            <span style={{
              background: riskStyle.badge,
              color: 'white',
              borderRadius: 4,
              padding: '3px 12px',
              fontSize: 13,
              fontWeight: 800,
            }}>
              {riskLevel}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ fontSize: 12, color: '#888', width: 70, flexShrink: 0 }}>근거</div>
            <div style={{ fontSize: 13, color: '#333' }}>{result.risk_rationale}</div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ fontSize: 12, color: '#888', width: 70, flexShrink: 0 }}>AI 유형</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(result.ai_types || []).map(t => (
                <span key={t} style={{
                  background: '#e8f4fd', color: '#1F4E78',
                  borderRadius: 4, padding: '2px 8px',
                  fontSize: 12, fontWeight: 600,
                }}>
                  {AI_TYPE_LABELS[t] || t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </ResultCard>

      {/* 카드 2: 권장 패턴 */}
      <ResultCard title="권장 패턴" icon="🏗️" textToCopy={result.recommended_pattern}>
        <div style={{ fontSize: 13, color: '#333', lineHeight: 1.7 }}>
          {(result.recommended_pattern || '').split(' / ').map((p, i) => (
            <div key={i} style={{ marginBottom: i < (result.recommended_pattern || '').split(' / ').length - 1 ? 8 : 0 }}>
              <span style={{ color: '#1F4E78', marginRight: 6 }}>▶</span>{p}
            </div>
          ))}
        </div>
      </ResultCard>

      {/* 카드 3: 필수 통제장치 */}
      <ResultCard
        title="필수 통제장치"
        icon="🔒"
        textToCopy={(result.required_controls || []).join('\n')}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(result.required_controls || []).map((ctrl, i) => {
            const [name, ...rest] = ctrl.split(':');
            return (
              <div key={i} style={{
                display: 'flex',
                gap: 10,
                padding: '8px 12px',
                background: isHigh ? '#fdf6f6' : '#f8f9fa',
                borderRadius: 6,
                borderLeft: `3px solid ${isHigh ? '#e74c3c' : '#1F4E78'}`,
              }}>
                <span style={{ color: isHigh ? '#e74c3c' : '#1F4E78', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                  {name}
                </span>
                {rest.length > 0 && (
                  <span style={{ fontSize: 12, color: '#555' }}>{rest.join(':').trim()}</span>
                )}
              </div>
            );
          })}
        </div>
      </ResultCard>

      {/* 카드 4: 평가/테스트 계획 */}
      <ResultCard title="평가/테스트 계획" icon="🧪" textToCopy={result.eval_plan}>
        <PreText text={result.eval_plan || ''} />
      </ResultCard>

      {/* 카드 5: 운영 계획 */}
      <ResultCard title="운영 계획" icon="⚙️" textToCopy={result.ops_plan}>
        <PreText text={result.ops_plan || ''} />
      </ResultCard>

      {/* 카드 6: PRD 초안 */}
      <ResultCard title="PRD 초안 (한국어)" icon="📄" textToCopy={result.prd_text}>
        <PreText text={result.prd_text || ''} />
      </ResultCard>

      <div style={{ paddingBottom: 32, textAlign: 'center', fontSize: 12, color: '#aaa' }}>
        rule_version: {result.rule_version} · 생성: {result.created_at?.slice(0, 16)}
      </div>
    </div>
  );
};

export default AiTriageResultPage;
