import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiTriageApi } from '../api/aiTriageApi';

const FONT = "'Inter', -apple-system, sans-serif";

const RISK = {
  High:   { bg: 'rgba(196,75,61,0.08)',   border: 'rgba(196,75,61,0.3)',  text: '#9A2A1C', badge: 'rgba(196,75,61,0.1)' },
  Medium: { bg: 'rgba(168,120,10,0.08)',  border: 'rgba(168,120,10,0.3)', text: '#7A5500', badge: 'rgba(168,120,10,0.1)' },
  Low:    { bg: 'rgba(61,139,110,0.08)',  border: 'rgba(61,139,110,0.3)', text: '#1E5E47', badge: 'rgba(61,139,110,0.1)' },
};

const AI_TYPE_LABELS = {
  classification: '분류', extraction: '추출', recommendation: '추천',
  llm: '생성(LLM)', anomaly: '이상탐지', prediction: '예측', rag: '사내지식Q&A',
};

const RiskBadge = ({ level }) => {
  if (!level) return <span style={{ color: '#C8C2BA', fontSize: 11 }}>미판정</span>;
  const c = RISK[level] || {};
  return (
    <span style={{
      background: c.badge, color: c.text,
      border: `1px solid ${c.border}`,
      borderRadius: 6, padding: '2px 10px',
      fontSize: 11, fontWeight: 700,
    }}>
      {level}
    </span>
  );
};

const AiTriagePage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRisk, setFilterRisk] = useState('all');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterRisk !== 'all') params.risk_level = filterRisk;
      if (search.trim()) params.search = search.trim();
      const res = await aiTriageApi.getAll(params);
      setItems(res.data.items || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filterRisk, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, fontFamily: FONT }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#D4613E', letterSpacing: 2.5, textTransform: 'uppercase', marginBottom: 8 }}>
            AI Decision Framework
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#111009', letterSpacing: -0.6 }}>
            AI 의사결정 프레임
          </div>
          <div style={{ fontSize: 13, color: '#7A7470', marginTop: 4 }}>
            AI 도입 전 리스크 판정 및 PRD 초안 자동 생성
          </div>
        </div>
        <button className="btn-primary" onClick={() => navigate('/ai-triage/new')}>
          + 새 의사결정 시작
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {[
              { key: 'all',    label: '전체' },
              { key: 'High',   label: 'High' },
              { key: 'Medium', label: 'Medium' },
              { key: 'Low',    label: 'Low' },
            ].map(({ key, label }) => {
              const active = filterRisk === key;
              const c = RISK[key];
              return (
                <button
                  key={key}
                  onClick={() => setFilterRisk(key)}
                  style={{
                    padding: '4px 14px', borderRadius: 6, fontSize: 12,
                    border: `1px solid ${active ? (c?.border || '#C8C2BA') : '#DDD8D0'}`,
                    background: active ? (c?.badge || '#F2EEE9') : '#F2EEE9',
                    color: active ? (c?.text || '#111009') : '#7A7470',
                    cursor: 'pointer', fontWeight: active ? 700 : 400,
                    fontFamily: FONT, transition: 'all 0.15s',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <input
            className="form-input"
            style={{ width: 200 }}
            placeholder="제목 검색..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && load()}
          />
          <button className="btn-secondary" onClick={load} style={{ padding: '7px 14px', fontSize: 12 }}>검색</button>
        </div>
      </div>

      {/* List */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#7A7470', fontSize: 13 }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            로딩 중...
          </div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#7A7470' }}>
            <div style={{ fontSize: 36, marginBottom: 12, opacity: 0.25 }}>🤖</div>
            <div style={{ fontSize: 14, marginBottom: 20 }}>등록된 의사결정 프레임이 없습니다.</div>
            <button className="btn-primary" onClick={() => navigate('/ai-triage/new')}>첫 번째 시작하기</button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['생성일', '제목', '리스크', 'AI 유형', '상태', ''].map(h => (
                  <th key={h} style={{
                    textAlign: 'left', padding: '10px 16px',
                    fontSize: 11, fontWeight: 600, color: '#7A7470',
                    borderBottom: '1px solid #DDD8D0',
                    background: '#F2EEE9',
                    textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const riskC = RISK[item.risk_level] || {};
                return (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: '1px solid #DDD8D0',
                      cursor: 'pointer',
                      background: item.risk_level ? riskC.bg : '#F2EEE9',
                      transition: 'background 0.12s',
                    }}
                    onClick={() => navigate(item.status === 'submitted' ? `/ai-triage/${item.id}` : `/ai-triage/${item.id}/edit`)}
                    onMouseEnter={e => e.currentTarget.style.background = '#F2EEE9'}
                    onMouseLeave={e => e.currentTarget.style.background = item.risk_level ? riskC.bg : '#F2EEE9'}
                  >
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#7A7470', whiteSpace: 'nowrap' }}>
                      {item.created_at?.slice(0, 10)}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: '#111009' }}>
                      {item.title || '(제목 없음)'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <RiskBadge level={item.risk_level} />
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {(item.ai_types || []).map(t => (
                          <span key={t} style={{
                            background: 'rgba(74,125,181,0.1)', color: '#2A5888',
                            border: '1px solid rgba(74,125,181,0.25)',
                            borderRadius: 4, padding: '2px 7px',
                            fontSize: 11, fontWeight: 600,
                          }}>
                            {AI_TYPE_LABELS[t] || t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        background: item.status === 'submitted' ? 'rgba(61,139,110,0.1)' : '#F2EEE9',
                        color: item.status === 'submitted' ? '#1E5E47' : '#7A7470',
                        border: `1px solid ${item.status === 'submitted' ? 'rgba(61,139,110,0.3)' : '#DDD8D0'}`,
                        borderRadius: 6, padding: '2px 8px',
                        fontSize: 11, fontWeight: 700,
                      }}>
                        {item.status === 'submitted' ? '완료' : '초안'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button
                        className="btn-secondary"
                        style={{ padding: '4px 12px', fontSize: 11 }}
                        onClick={e => {
                          e.stopPropagation();
                          navigate(item.status === 'submitted' ? `/ai-triage/${item.id}` : `/ai-triage/${item.id}/edit`);
                        }}
                      >
                        {item.status === 'submitted' ? '결과 보기' : '이어서 작성'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AiTriagePage;
