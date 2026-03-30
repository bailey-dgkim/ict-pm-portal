import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiTriageApi } from '../api/aiTriageApi';

const RISK_COLORS = {
  High: { bg: '#fdf2f2', border: '#e74c3c', text: '#c0392b', badge: '#e74c3c' },
  Medium: { bg: '#fffbf0', border: '#f39c12', text: '#d68910', badge: '#f39c12' },
  Low: { bg: '#f0fdf4', border: '#27ae60', text: '#1e8449', badge: '#27ae60' },
};

const AI_TYPE_LABELS = {
  classification: '분류',
  extraction: '추출',
  recommendation: '추천',
  llm: '생성(LLM)',
  anomaly: '이상탐지',
  prediction: '예측',
  rag: '사내지식Q&A(RAG)',
};

const RiskBadge = ({ level }) => {
  if (!level) return <span style={{ color: '#aaa', fontSize: 11 }}>미판정</span>;
  const c = RISK_COLORS[level] || {};
  return (
    <span style={{
      background: c.badge,
      color: 'white',
      borderRadius: 4,
      padding: '2px 8px',
      fontSize: 11,
      fontWeight: 700,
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
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filterRisk, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#1F4E78' }}>
            AI 프로젝트 의사결정 프레임
          </div>
          <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
            AI 도입 전 리스크 판정 및 PRD 초안 자동 생성
          </div>
        </div>
        <button
          className="btn-primary"
          onClick={() => navigate('/ai-triage/new')}
        >
          + 새 의사결정 시작
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'High', 'Medium', 'Low'].map(r => (
              <button
                key={r}
                onClick={() => setFilterRisk(r)}
                style={{
                  padding: '4px 12px',
                  borderRadius: 4,
                  border: '1px solid #ddd',
                  background: filterRisk === r ? '#1F4E78' : 'white',
                  color: filterRisk === r ? 'white' : '#666',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontWeight: filterRisk === r ? 700 : 400,
                }}
              >
                {r === 'all' ? '전체' : r + ' 리스크'}
              </button>
            ))}
          </div>
          <input
            style={{
              border: '1px solid #ddd',
              borderRadius: 4,
              padding: '5px 10px',
              fontSize: 12,
              width: 200,
            }}
            placeholder="제목 검색..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && load()}
          />
          <button
            onClick={load}
            style={{
              padding: '5px 12px',
              borderRadius: 4,
              border: '1px solid #1F4E78',
              background: 'white',
              color: '#1F4E78',
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            검색
          </button>
        </div>
      </div>

      {/* List */}
      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>로딩 중...</div>
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#aaa' }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>🤖</div>
            <div style={{ fontSize: 14, marginBottom: 16 }}>아직 등록된 의사결정 프레임이 없습니다.</div>
            <button className="btn-primary" onClick={() => navigate('/ai-triage/new')}>
              첫 번째 시작하기
            </button>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
                {['생성일', '제목', '리스크', 'AI 유형', '상태', ''].map(h => (
                  <th key={h} style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#888',
                    whiteSpace: 'nowrap',
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr
                  key={item.id}
                  style={{ borderBottom: '1px solid #f5f5f5', cursor: 'pointer' }}
                  onClick={() => navigate(item.status === 'submitted' ? `/ai-triage/${item.id}` : `/ai-triage/${item.id}/edit`)}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8f9ff'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px', fontSize: 12, color: '#888', whiteSpace: 'nowrap' }}>
                    {item.created_at?.slice(0, 10)}
                  </td>
                  <td style={{ padding: '12px', fontSize: 13, fontWeight: 600, color: '#1a1a2e' }}>
                    {item.title || '(제목 없음)'}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <RiskBadge level={item.risk_level} />
                  </td>
                  <td style={{ padding: '12px' }}>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {(item.ai_types || []).map(t => (
                        <span key={t} style={{
                          background: '#e8f4fd',
                          color: '#1F4E78',
                          borderRadius: 3,
                          padding: '2px 6px',
                          fontSize: 11,
                          fontWeight: 600,
                        }}>
                          {AI_TYPE_LABELS[t] || t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      background: item.status === 'submitted' ? '#e8f8f0' : '#f5f5f5',
                      color: item.status === 'submitted' ? '#27ae60' : '#888',
                      borderRadius: 4,
                      padding: '2px 8px',
                      fontSize: 11,
                      fontWeight: 600,
                    }}>
                      {item.status === 'submitted' ? '완료' : '초안'}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button
                      className="btn-secondary"
                      style={{ padding: '4px 10px', fontSize: 11 }}
                      onClick={e => {
                        e.stopPropagation();
                        navigate(item.status === 'submitted' ? `/ai-triage/${item.id}` : `/ai-triage/${item.id}/edit`);
                      }}
                    >
                      {item.status === 'submitted' ? '결과 보기' : '이어서 작성'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AiTriagePage;
