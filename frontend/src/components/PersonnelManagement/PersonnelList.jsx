import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { personApi } from '../../api/personnelApi';

const FONT = "'Inter', -apple-system, sans-serif";

const StatusDot = ({ status }) => {
  const colors = {
    completed:   '#3D8B6E',
    in_progress: '#4A7DB5',
    not_started: '#C8C2BA',
  };
  return (
    <span style={{
      display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
      background: colors[status] || '#C8C2BA',
    }} title={status} />
  );
};

const DEPARTURE_STEPS = ['신청완료', '승인대기', '처리중', '완료'];

const DepartureProgressModal = ({ person, onClose, onSaved }) => {
  const [progress, setProgress] = useState(person.departure_progress || '신청완료');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`/api/persons/${person.id}/departure-status`, {
        person_status: progress === '완료' ? 'departed' : 'departure_pending',
        departure_progress: progress,
      });
      onSaved();
    } catch (e) {
      alert('저장 실패: ' + (e.response?.data?.detail || e.message));
    } finally { setSaving(false); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,23,22,0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
      <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 14, padding: 28, width: 380, fontFamily: FONT, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: '#111009' }}>퇴소 진행상황 업데이트</div>
        <div style={{ fontSize: 12, color: '#7A7470', marginBottom: 20 }}>{person.company} / {person.name}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {DEPARTURE_STEPS.map(step => (
            <label key={step} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', borderRadius: 8, cursor: 'pointer',
              border: `1px solid ${progress === step ? 'rgba(196,75,61,0.4)' : '#DDD8D0'}`,
              background: progress === step ? 'rgba(196,75,61,0.07)' : '#FDFCFA',
              transition: 'all 0.15s',
            }}>
              <input type="radio" value={step} checked={progress === step} onChange={() => setProgress(step)} style={{ accentColor: '#C44B3D' }} />
              <span style={{ fontSize: 13, fontWeight: progress === step ? 700 : 400, color: progress === step ? '#111009' : '#3D3935' }}>{step}</span>
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn-secondary" onClick={onClose} disabled={saving}>취소</button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{ padding: '8px 20px', background: 'rgba(196,75,61,0.1)', color: '#9A2A1C', border: '1px solid rgba(196,75,61,0.35)', borderRadius: 6, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: FONT }}
          >
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </div>
    </div>
  );
};

const PersonnelList = ({ onExitClick }) => {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active_all');
  const [departureModal, setDepartureModal] = useState(null);

  const fetchPersons = () => {
    setLoading(true);
    personApi.getAll().then(res => setPersons(res.data.persons || []))
      .catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { fetchPersons(); }, []);

  const filtered = persons.filter(p => {
    const matchSearch = p.name?.includes(search) || p.company?.includes(search) || p.project_name?.includes(search);
    const matchStatus =
      statusFilter === 'active_all' ? p.person_status !== 'departed' :
      statusFilter === 'all'        ? true :
      p.person_status === statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = {
    total:             persons.filter(p => p.person_status !== 'departed').length,
    active:            persons.filter(p => p.person_status === 'active').length,
    departure_pending: persons.filter(p => p.person_status === 'departure_pending').length,
    departed:          persons.filter(p => p.person_status === 'departed').length,
  };

  const STAT_CARDS = [
    { label: '전체(퇴소제외)', value: stats.total,             color: '#4A7DB5', bg: 'rgba(74,125,181,0.08)',  border: 'rgba(74,125,181,0.3)',  key: 'active_all' },
    { label: '재직 중',        value: stats.active,            color: '#3D8B6E', bg: 'rgba(61,139,110,0.08)', border: 'rgba(61,139,110,0.3)', key: 'active' },
    { label: '퇴소 진행',      value: stats.departure_pending, color: '#C44B3D', bg: 'rgba(196,75,61,0.08)',  border: 'rgba(196,75,61,0.3)',  key: 'departure_pending' },
    { label: '퇴소 완료',      value: stats.departed,          color: '#7A7470', bg: 'rgba(0,0,0,0.04)',      border: '#DDD8D0',              key: 'departed' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: FONT }}>
      {departureModal && (
        <DepartureProgressModal
          person={departureModal}
          onClose={() => setDepartureModal(null)}
          onSaved={() => { setDepartureModal(null); fetchPersons(); }}
        />
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {STAT_CARDS.map(s => (
          <div
            key={s.key}
            className="card"
            onClick={() => setStatusFilter(statusFilter === s.key ? 'active_all' : s.key)}
            style={{
              textAlign: 'center', padding: '16px',
              cursor: 'pointer',
              border: statusFilter === s.key ? `1px solid ${s.border}` : '1px solid #DDD8D0',
              background: statusFilter === s.key ? s.bg : '#F2EEE9',
              transition: 'all 0.15s',
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color, letterSpacing: -0.5 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#7A7470', marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 검색 */}
      <input
        className="form-input"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="이름, 회사명, 프로젝트명으로 검색..."
        style={{ maxWidth: 340 }}
      />

      {/* 테이블 */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#7A7470', fontSize: 13 }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            로딩 중...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#7A7470', fontSize: 13 }}>
            {search ? '검색 결과가 없습니다.' : '등록된 인원이 없습니다.'}
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>프로젝트</th><th>이름</th><th>회사</th>
                <th style={{ textAlign: 'center' }}>HKIM</th>
                <th style={{ textAlign: 'center' }}>출입증</th>
                <th style={{ textAlign: 'center' }}>SRMS</th>
                <th>진행률</th>
                <th>상태</th>
                <th style={{ textAlign: 'center' }}>퇴소</th>
                <th style={{ textAlign: 'center' }}>삭제</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const isDeparturePending = p.person_status === 'departure_pending';
                const isDeparted = p.person_status === 'departed';
                const isActive = p.person_status === 'active' || !p.person_status;
                return (
                  <tr
                    key={p.id}
                    style={{
                      background: isDeparturePending ? 'rgba(196,75,61,0.04)' : 'transparent',
                      borderLeft: isDeparturePending ? '3px solid rgba(196,75,61,0.5)' : '3px solid transparent',
                    }}
                  >
                    <td style={{ fontWeight: 600, color: '#4A7DB5', fontSize: 12 }}>
                      {p.project_name || <span style={{ color: '#C8C2BA', fontStyle: 'italic' }}>미지정</span>}
                    </td>
                    <td style={{ fontWeight: 700, color: '#111009' }}>{p.name}</td>
                    <td style={{ color: '#3D3935' }}>{p.company}</td>
                    <td style={{ textAlign: 'center' }}><StatusDot status={p.status_hkim} /></td>
                    <td style={{ textAlign: 'center' }}><StatusDot status={p.status_access_card} /></td>
                    <td style={{ textAlign: 'center' }}><StatusDot status={p.status_srms} /></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div className="progress-bar-container" style={{ height: 5, flex: 1 }}>
                          <div className="progress-bar-fill" style={{
                            width: `${p.progress || 0}%`,
                            backgroundColor: p.progress >= 100 ? '#3D8B6E' : '#D4613E',
                            height: 5,
                          }} />
                        </div>
                        <span style={{ fontSize: 11, color: '#7A7470', minWidth: 28 }}>{p.progress || 0}%</span>
                      </div>
                    </td>
                    <td>
                      {isDeparturePending && (
                        <span
                          onClick={() => setDepartureModal(p)}
                          style={{
                            display: 'inline-block',
                            background: 'rgba(196,75,61,0.08)', color: '#9A2A1C',
                            fontWeight: 600, fontSize: 11, padding: '3px 10px', borderRadius: 10,
                            cursor: 'pointer', border: '1px solid rgba(196,75,61,0.3)',
                          }}
                          title="클릭하여 진행상황 업데이트"
                        >
                          {p.departure_progress || '퇴소 진행 중'} ▾
                        </span>
                      )}
                      {isDeparted && (
                        <span style={{ background: '#F2EEE9', color: '#7A7470', fontSize: 11, padding: '3px 10px', borderRadius: 10, border: '1px solid #DDD8D0' }}>
                          퇴소 완료
                        </span>
                      )}
                      {isActive && <span style={{ fontSize: 11, color: '#7A7470' }}>재직 중</span>}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => {
                          if (isActive) {
                            onExitClick && onExitClick(p);
                            axios.put(`/api/persons/${p.id}/departure-status`, { person_status: 'departure_pending', departure_progress: '신청완료' })
                              .then(() => fetchPersons()).catch(console.error);
                          }
                        }}
                        disabled={!isActive}
                        style={{
                          padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                          border: isActive ? '1px solid rgba(196,75,61,0.35)' : '1px solid #DDD8D0',
                          background: isActive ? 'rgba(196,75,61,0.08)' : '#F2EEE9',
                          color: isActive ? '#9A2A1C' : '#C8C2BA',
                          cursor: isActive ? 'pointer' : 'not-allowed',
                          whiteSpace: 'nowrap', fontFamily: FONT,
                        }}
                      >
                        퇴소
                      </button>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => {
                          if (!window.confirm(`${p.name} (${p.company}) 인원을 삭제하시겠습니까?`)) return;
                          axios.delete(`/api/persons/${p.id}`)
                            .then(() => setPersons(prev => prev.filter(x => x.id !== p.id)))
                            .catch(e => alert('삭제 실패: ' + (e.response?.data?.detail || e.message)));
                        }}
                        style={{
                          padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                          border: '1px solid #DDD8D0', background: '#F2EEE9', color: '#7A7470',
                          cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: FONT,
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(196,75,61,0.35)'; e.currentTarget.style.color = '#9A2A1C'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#DDD8D0'; e.currentTarget.style.color = '#7A7470'; }}
                      >
                        삭제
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

export default PersonnelList;
