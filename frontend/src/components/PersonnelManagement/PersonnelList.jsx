import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { personApi } from '../../api/personnelApi';

const StatusDot = ({ status }) => {
  const colors = { completed: '#27AE60', in_progress: '#1F4E78', not_started: '#ddd' };
  return (
    <span style={{
      display: 'inline-block', width: 10, height: 10, borderRadius: '50%',
      background: colors[status] || '#ddd',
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
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
    }}>
      <div style={{
        background: '#fff', borderRadius: 10, padding: 28, width: 380,
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: '#24292F' }}>
          퇴소 진행상황 업데이트
        </div>
        <div style={{ fontSize: 12, color: '#57606A', marginBottom: 20 }}>
          {person.company} / {person.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {DEPARTURE_STEPS.map(step => (
            <label key={step} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', borderRadius: 6, cursor: 'pointer',
              border: `2px solid ${progress === step ? '#D1242F' : '#D0D7DE'}`,
              background: progress === step ? '#FFEBE9' : '#fff',
            }}>
              <input
                type="radio"
                value={step}
                checked={progress === step}
                onChange={() => setProgress(step)}
                style={{ accentColor: '#D1242F' }}
              />
              <span style={{ fontSize: 13, fontWeight: progress === step ? 700 : 400 }}>{step}</span>
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn-secondary" onClick={onClose} disabled={saving}>취소</button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: '8px 20px', background: '#D1242F', color: '#fff',
              border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 13, cursor: 'pointer',
            }}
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
  const [statusFilter, setStatusFilter] = useState('active_all'); // active_all | active | departure_pending | departed
  const [departureModal, setDepartureModal] = useState(null); // person object

  const fetchPersons = () => {
    setLoading(true);
    personApi.getAll().then(res => {
      setPersons(res.data.persons || []);
    }).catch(console.error).finally(() => setLoading(false));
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
    total: persons.length,
    active: persons.filter(p => p.person_status === 'active').length,
    departure_pending: persons.filter(p => p.person_status === 'departure_pending').length,
    departed: persons.filter(p => p.person_status === 'departed').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {departureModal && (
        <DepartureProgressModal
          person={departureModal}
          onClose={() => setDepartureModal(null)}
          onSaved={() => { setDepartureModal(null); fetchPersons(); }}
        />
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {[
          { label: '전체(퇴소제외)', value: stats.active + stats.departure_pending, color: '#1F4E78', key: 'active_all' },
          { label: '재직 중', value: stats.active, color: '#27AE60', key: 'active' },
          { label: '퇴소 진행', value: stats.departure_pending, color: '#D1242F', key: 'departure_pending' },
          { label: '퇴소 완료', value: stats.departed, color: '#57606A', key: 'departed' },
        ].map(s => (
          <div
            key={s.label}
            className="card"
            onClick={() => setStatusFilter(statusFilter === s.key ? 'active_all' : s.key)}
            style={{
              textAlign: 'center', padding: '14px 16px', cursor: 'pointer',
              border: statusFilter === s.key ? `2px solid ${s.color}` : '1px solid #D0D7DE',
              background: statusFilter === s.key ? '#F6F8FA' : '#fff',
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 검색 */}
      <input
        className="form-input"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="이름, 회사명, 프로젝트명으로 검색..."
        style={{ maxWidth: 320 }}
      />

      {/* 테이블 */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>로딩 중...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#aaa' }}>
            {search ? '검색 결과가 없습니다.' : '등록된 인원이 없습니다.'}
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>프로젝트</th>
                <th>이름</th>
                <th>회사</th>
                <th style={{ textAlign: 'center' }}>HKIM</th>
                <th style={{ textAlign: 'center' }}>출입증</th>
                <th style={{ textAlign: 'center' }}>SRMS</th>
                <th>진행률</th>
                <th>상태 / 퇴소 진행</th>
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
                      background: isDeparturePending ? '#FFF0F0' : undefined,
                      borderLeft: isDeparturePending ? '3px solid #D1242F' : '3px solid transparent',
                    }}
                  >
                    {/* ID 대신 프로젝트명 */}
                    <td style={{ fontWeight: 600, color: '#1F4E78', fontSize: 12 }}>
                      {p.project_name || <span style={{ color: '#ccc', fontStyle: 'italic' }}>미지정</span>}
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ color: '#666' }}>{p.company}</td>
                    <td style={{ textAlign: 'center' }}><StatusDot status={p.status_hkim} /></td>
                    <td style={{ textAlign: 'center' }}><StatusDot status={p.status_access_card} /></td>
                    <td style={{ textAlign: 'center' }}><StatusDot status={p.status_srms} /></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div className="progress-bar-container" style={{ height: 6, flex: 1 }}>
                          <div
                            className="progress-bar-fill"
                            style={{
                              width: `${p.progress || 0}%`,
                              backgroundColor: p.progress >= 100 ? '#27AE60' : '#1F4E78',
                              height: 6,
                            }}
                          />
                        </div>
                        <span style={{ fontSize: 11, color: '#888', minWidth: 30 }}>{p.progress || 0}%</span>
                      </div>
                    </td>

                    {/* 상태 / 퇴소 진행상황 */}
                    <td>
                      {isDeparturePending && (
                        <span
                          onClick={() => setDepartureModal(p)}
                          style={{
                            display: 'inline-block',
                            background: '#FFEBE9', color: '#D1242F', fontWeight: 700,
                            fontSize: 11, padding: '3px 10px', borderRadius: 12,
                            cursor: 'pointer', border: '1px solid #FFCECB',
                          }}
                          title="클릭하여 진행상황 업데이트"
                        >
                          {p.departure_progress || '퇴소 진행 중'} ▾
                        </span>
                      )}
                      {isDeparted && (
                        <span style={{
                          background: '#F0F0F0', color: '#57606A',
                          fontSize: 11, padding: '3px 10px', borderRadius: 12,
                        }}>
                          퇴소 완료
                        </span>
                      )}
                      {isActive && (
                        <span style={{ fontSize: 11, color: '#57606A' }}>재직 중</span>
                      )}
                    </td>

                    {/* 퇴소 버튼 */}
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => {
                          if (isActive) {
                            // 퇴소 절차 탭으로 이동
                            onExitClick && onExitClick(p);
                            // 동시에 departure_pending으로 상태 변경
                            axios.put(`/api/persons/${p.id}/departure-status`, {
                              person_status: 'departure_pending',
                              departure_progress: '신청완료',
                            }).then(() => fetchPersons()).catch(console.error);
                          }
                        }}
                        disabled={!isActive}
                        style={{
                          padding: '4px 12px', borderRadius: 4, fontSize: 11, fontWeight: 600,
                          border: isActive ? '1px solid #E74C3C' : '1px solid #ddd',
                          background: 'white',
                          color: isActive ? '#E74C3C' : '#bbb',
                          cursor: isActive ? 'pointer' : 'not-allowed',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        퇴소
                      </button>
                    </td>

                    {/* 삭제 버튼 */}
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => {
                          if (!window.confirm(`${p.name} (${p.company}) 인원을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`)) return;
                          axios.delete(`/api/persons/${p.id}`)
                            .then(() => setPersons(prev => prev.filter(x => x.id !== p.id)))
                            .catch(e => alert('삭제 실패: ' + (e.response?.data?.detail || e.message)));
                        }}
                        style={{
                          padding: '4px 10px', borderRadius: 4, fontSize: 11, fontWeight: 600,
                          border: '1px solid #D0D7DE',
                          background: 'white',
                          color: '#57606A',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#D1242F'; e.currentTarget.style.color = '#D1242F'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#D0D7DE'; e.currentTarget.style.color = '#57606A'; }}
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
