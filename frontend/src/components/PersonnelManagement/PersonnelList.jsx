import React, { useState, useEffect } from 'react';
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

const PersonnelList = () => {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    personApi.getAll().then(res => {
      setPersons(res.data.persons || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered = persons.filter(p =>
    p.name?.includes(search) || p.company?.includes(search) || p.id?.includes(search)
  );

  const stats = {
    total: persons.length,
    onboarding: persons.filter(p => p.progress < 100).length,
    completed: persons.filter(p => p.progress >= 100).length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {[
          { label: '전체 인원', value: stats.total, color: '#1F4E78' },
          { label: '온보딩 진행 중', value: stats.onboarding, color: '#F39C12' },
          { label: '온보딩 완료', value: stats.completed, color: '#27AE60' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', padding: '14px 16px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <input
        className="form-input"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="이름, 회사명, ID로 검색..."
        style={{ maxWidth: 300 }}
      />

      {/* Table */}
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
                <th>ID</th>
                <th>이름</th>
                <th>회사</th>
                <th style={{ textAlign: 'center' }}>HKIM</th>
                <th style={{ textAlign: 'center' }}>출입증</th>
                <th style={{ textAlign: 'center' }}>SRMS</th>
                <th>진행률</th>
                <th>등록일</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 600, color: '#1F4E78', fontSize: 12 }}>{p.id}</td>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td style={{ color: '#666' }}>{p.company}</td>
                  <td style={{ textAlign: 'center' }}><StatusDot status={p.status_hkim} /></td>
                  <td style={{ textAlign: 'center' }}><StatusDot status={p.status_access_card} /></td>
                  <td style={{ textAlign: 'center' }}><StatusDot status={p.status_srms} /></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div className="progress-bar-container" style={{ height: 6, flex: 1 }}>
                        <div className="progress-bar-fill" style={{ width: `${p.progress || 0}%`, backgroundColor: p.progress >= 100 ? '#27AE60' : '#1F4E78', height: 6 }} />
                      </div>
                      <span style={{ fontSize: 11, color: '#888', minWidth: 30 }}>{p.progress || 0}%</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 11, color: '#aaa' }}>{p.created_at?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default PersonnelList;
