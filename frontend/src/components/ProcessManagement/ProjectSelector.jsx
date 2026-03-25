import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../../api/projectApi';

const STATUS_LABELS = {
  planning: { label: '계획', badge: 'badge-gray' },
  active: { label: '진행중', badge: 'badge-blue' },
  completed: { label: '완료', badge: 'badge-green' },
  on_hold: { label: '보류', badge: 'badge-yellow' },
};

const ProjectSelector = ({ selectedId }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    projectApi.getAll().then(res => {
      setProjects(res.data.projects || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await projectApi.create({ name: newName.trim(), status: 'planning' });
      const project = res.data.project;
      setProjects(prev => [...prev, project]);
      setNewName('');
      setShowCreate(false);
      navigate(`/process/${project.id}`);
    } catch (e) {
      alert(e.message);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>로딩 중...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 15 }}>📋 프로젝트 선택</div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>+ 새 프로젝트</button>
      </div>

      {showCreate && (
        <div style={{ background: '#f0f6ff', border: '1px solid #1F4E78', borderRadius: 8, padding: 16, marginBottom: 16, display: 'flex', gap: 8 }}>
          <input
            className="form-input"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            placeholder="프로젝트명 입력 후 Enter"
            autoFocus
          />
          <button className="btn-primary" onClick={handleCreate} disabled={creating}>
            {creating ? '생성 중...' : '생성'}
          </button>
          <button className="btn-secondary" onClick={() => setShowCreate(false)}>취소</button>
        </div>
      )}

      {projects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#aaa' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
          <div>프로젝트가 없습니다.</div>
          <button className="btn-primary" style={{ marginTop: 12 }} onClick={() => setShowCreate(true)}>첫 프로젝트 만들기</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
          {projects.map(p => {
            const si = STATUS_LABELS[p.status] || STATUS_LABELS.planning;
            const isSelected = p.id === selectedId;
            return (
              <div
                key={p.id}
                onClick={() => navigate(`/process/${p.id}`)}
                style={{
                  border: `2px solid ${isSelected ? '#1F4E78' : '#e8eaf0'}`,
                  borderRadius: 8,
                  padding: '14px 16px',
                  background: isSelected ? '#EBF5FB' : 'white',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { if (!isSelected) e.currentTarget.style.borderColor = '#1F4E78'; }}
                onMouseLeave={e => { if (!isSelected) e.currentTarget.style.borderColor = '#e8eaf0'; }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: '#999' }}>{p.id}</span>
                  <span className={`badge ${si.badge}`}>{si.label}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{p.name}</div>
                {p.pm_name && <div style={{ fontSize: 11, color: '#888' }}>👤 {p.pm_name}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProjectSelector;
