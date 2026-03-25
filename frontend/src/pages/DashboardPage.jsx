import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../api/projectApi';
import { checklistApi } from '../api/checklistApi';
import ProjectCard from '../components/Dashboard/ProjectCard';
import MilestoneChart from '../components/Dashboard/MilestoneChart';
import RiskPanel from '../components/Dashboard/RiskPanel';

const STATUS_LABELS = {
  planning: '계획', active: '진행중', completed: '완료', on_hold: '보류',
};

const CreateProjectModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({ name: '', description: '', pm_name: '', client: '', start_date: '', end_date: '', status: 'planning' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!form.name.trim()) { setError('프로젝트명을 입력하세요.'); return; }
    setLoading(true);
    try {
      const res = await projectApi.create(form);
      onCreated(res.data.project);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span>🆕 새 프로젝트 등록</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: 18 }}>×</button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="form-label required">프로젝트명</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="프로젝트명을 입력하세요" autoFocus />
            </div>
            <div>
              <label className="form-label">설명</label>
              <textarea className="form-input" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="프로젝트 설명" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="form-label">PM</label>
                <input className="form-input" value={form.pm_name} onChange={e => setForm(f => ({ ...f, pm_name: e.target.value }))} placeholder="PM 이름" />
              </div>
              <div>
                <label className="form-label">고객사</label>
                <input className="form-input" value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))} placeholder="고객사명" />
              </div>
              <div>
                <label className="form-label">시작일</label>
                <input className="form-input" type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">종료일</label>
                <input className="form-input" type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="form-label">상태</label>
              <select className="form-input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option value="planning">계획</option>
                <option value="active">진행중</option>
                <option value="on_hold">보류</option>
              </select>
            </div>
            {error && <div style={{ background: '#fdf2f2', border: '1px solid #f5c6cb', borderRadius: 4, padding: '8px 12px', fontSize: 12, color: '#721c24' }}>{error}</div>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={onClose}>취소</button>
              <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
                {loading ? '등록 중...' : '프로젝트 등록'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const res = await projectApi.getAll();
      const projectList = res.data.projects || [];
      // Load progress for each project
      const withProgress = await Promise.all(
        projectList.map(async (p) => {
          try {
            const pr = await checklistApi.getProgress(p.id);
            return { ...p, checklist_progress: pr.data.progress.overall };
          } catch {
            return { ...p, checklist_progress: 0 };
          }
        })
      );
      setProjects(withProgress);
    } catch (e) {
      console.error('Failed to load projects', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const handleDelete = async (id) => {
    if (!window.confirm('프로젝트를 삭제하시겠습니까?')) return;
    await projectApi.delete(id);
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const handleCreated = (project) => {
    setShowCreateModal(false);
    navigate(`/process/${project.id}`);
  };

  const filtered = filterStatus === 'all' ? projects : projects.filter(p => p.status === filterStatus);

  // Stats
  const stats = {
    total: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    avgProgress: projects.length ? Math.round(projects.reduce((s, p) => s + (p.checklist_progress || 0), 0) / projects.length) : 0,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: '전체 프로젝트', value: stats.total, icon: '📁', color: '#1F4E78' },
          { label: '진행중', value: stats.active, icon: '🚀', color: '#2471A3' },
          { label: '완료', value: stats.completed, icon: '✅', color: '#27AE60' },
          { label: '평균 진행률', value: `${stats.avgProgress}%`, icon: '📊', color: '#9B59B6' },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 6 }}>{stat.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Chart + Risk Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>📈 프로젝트 진행률</div>
          <MilestoneChart projects={projects} />
        </div>
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16 }}>⚠️ 리스크 현황</div>
          <RiskPanel projects={projects} />
        </div>
      </div>

      {/* Project List */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>📁 프로젝트 목록</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {/* Filter */}
            <div style={{ display: 'flex', gap: 6 }}>
              {['all', 'planning', 'active', 'completed', 'on_hold'].map(s => (
                <button
                  key={s}
                  onClick={() => setFilterStatus(s)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 4,
                    border: '1px solid #ddd',
                    background: filterStatus === s ? '#1F4E78' : 'white',
                    color: filterStatus === s ? 'white' : '#666',
                    fontSize: 11,
                    cursor: 'pointer',
                    fontWeight: filterStatus === s ? 600 : 400,
                  }}
                >
                  {s === 'all' ? '전체' : STATUS_LABELS[s]}
                </button>
              ))}
            </div>
            <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
              + 새 프로젝트
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>로딩 중...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#aaa' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📂</div>
            <div>프로젝트가 없습니다.</div>
            <button className="btn-primary" style={{ marginTop: 12 }} onClick={() => setShowCreateModal(true)}>첫 프로젝트 등록</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {filtered.map(p => (
              <ProjectCard key={p.id} project={p} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {showCreateModal && <CreateProjectModal onClose={() => setShowCreateModal(false)} onCreated={handleCreated} />}
    </div>
  );
};

export default DashboardPage;
