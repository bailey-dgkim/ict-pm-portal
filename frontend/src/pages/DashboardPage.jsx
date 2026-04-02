import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../api/projectApi';
import { checklistApi } from '../api/checklistApi';
import ProjectCard from '../components/Dashboard/ProjectCard';

const FONT = "'Inter', -apple-system, sans-serif";

const STATUS_LABELS = {
  planning: '계획', active: '진행중', completed: '완료', on_hold: '보류',
};

const STATUS_COLORS = {
  planning: { bg: '#FEF9C3', color: '#854D0E' },
  active:   { bg: '#DCFCE7', color: '#16A34A' },
  completed:{ bg: '#EEF2FF', color: '#5E6AD2' },
  on_hold:  { bg: '#F4F4F6', color: '#71717A' },
};

// ── Create project modal ───────────────────────────────────────────────────────
const CreateProjectModal = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    name: '', description: '', pm_name: '', client: '',
    start_date: '', end_date: '', status: 'planning',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async () => {
    if (!form.name.trim()) { setError('프로젝트명을 입력하세요.'); return; }
    setLoading(true);
    try {
      const res = await projectApi.create(form);
      onCreated(res.data.project);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span style={{ fontFamily: FONT }}>새 프로젝트 등록</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#71717A', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>×</button>
        </div>
        <div className="modal-body" style={{ fontFamily: FONT }}>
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
            {error && (
              <div style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, padding: '8px 12px', fontSize: 12, color: '#DC2626' }}>
                {error}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', paddingTop: 4 }}>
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

// ── Quick action card ──────────────────────────────────────────────────────────
const QuickCard = ({ icon, title, description, onClick, accent = '#5E6AD2' }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#fff',
        border: `1px solid ${hovered ? accent + '55' : '#E8E8EC'}`,
        borderRadius: 10,
        padding: '18px 20px',
        cursor: 'pointer',
        transition: 'border-color 150ms, box-shadow 150ms, transform 150ms',
        boxShadow: hovered ? `0 4px 20px rgba(0,0,0,0.07)` : '0 1px 4px rgba(0,0,0,0.04)',
        transform: hovered ? 'translateY(-1px)' : 'none',
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 9,
        background: accent + '14',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18, marginBottom: 12,
      }}>
        {icon}
      </div>
      <div style={{ fontSize: 13, fontWeight: 600, color: '#18181B', marginBottom: 4, letterSpacing: -0.2 }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: '#71717A', lineHeight: 1.5 }}>
        {description}
      </div>
    </div>
  );
};

// ── Main page ──────────────────────────────────────────────────────────────────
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
      const withProgress = await Promise.all(
        projectList.map(async (p) => {
          try {
            const pr = await checklistApi.getProgress(p.id);
            return { ...p, checklist_progress: pr.data.progress.overall };
          } catch { return { ...p, checklist_progress: 0 }; }
        })
      );
      setProjects(withProgress);
    } catch (e) {
      console.error('Failed to load projects', e);
    } finally { setLoading(false); }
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

  const stats = {
    total: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    avgProgress: projects.length
      ? Math.round(projects.reduce((s, p) => s + (p.checklist_progress || 0), 0) / projects.length)
      : 0,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28, fontFamily: FONT }}>

      {/* ── Hero ── */}
      <div style={{
        background: '#fff',
        border: '1px solid #E8E8EC',
        borderRadius: 12,
        padding: '32px 36px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative background shape */}
        <div style={{
          position: 'absolute', top: -60, right: -60,
          width: 280, height: 280, borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(94,106,210,0.07) 0%, rgba(139,143,232,0.03) 100%)',
          pointerEvents: 'none',
        }} />

        <div style={{ fontSize: 11, fontWeight: 600, color: '#5E6AD2', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 10 }}>
          Hyundai Motor &amp; Kia · ICT Division
        </div>
        <div style={{
          fontSize: 28, fontWeight: 800, color: '#18181B',
          letterSpacing: -0.8, lineHeight: 1.2, marginBottom: 8,
        }}>
          All in one for<br />ICT Division PM
        </div>
        <div style={{ fontSize: 14, color: '#71717A', marginBottom: 24, maxWidth: 480, lineHeight: 1.6 }}>
          프로젝트, 인원, 업무 프로세스를 한 곳에서 관리하세요.
        </div>
        <button
          className="btn-primary"
          onClick={() => setShowCreateModal(true)}
          style={{ fontSize: 13 }}
        >
          + 새 프로젝트
        </button>
      </div>

      {/* ── Quick access ── */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#A1A1AA', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 12 }}>
          빠른 이동
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <QuickCard
            icon="👥" title="인원 관리"
            description="협력사 인원 투입·퇴소·마일스톤 관리"
            onClick={() => navigate('/personnel')}
            accent="#5E6AD2"
          />
          <QuickCard
            icon="📋" title="업무 프로세스"
            description="프로젝트별 체크리스트 및 진행률"
            onClick={() => navigate('/process')}
            accent="#059669"
          />
          <QuickCard
            icon="🤖" title="AI 의사결정"
            description="AI 기반 트리아지 및 의사결정 지원"
            onClick={() => navigate('/ai-triage')}
            accent="#D97706"
          />
          <QuickCard
            icon="💳" title="활동비 관리"
            description="PM 월 활동비 실적 기록 및 발송"
            onClick={() => navigate('/activity-expense')}
            accent="#DC2626"
          />
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { label: '전체 프로젝트', value: stats.total,        sub: '등록된 프로젝트 수',   color: '#18181B' },
          { label: '진행중',        value: stats.active,       sub: '현재 진행 중',          color: '#16A34A' },
          { label: '완료',          value: stats.completed,    sub: '완료된 프로젝트',        color: '#5E6AD2' },
          { label: '평균 진행률',   value: `${stats.avgProgress}%`, sub: '체크리스트 기준', color: '#D97706' },
        ].map(stat => (
          <div key={stat.label} style={{
            background: '#fff', border: '1px solid #E8E8EC', borderRadius: 10,
            padding: '16px 20px',
          }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: stat.color, letterSpacing: -0.5, marginBottom: 4 }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, color: '#3F3F46', marginBottom: 2 }}>{stat.label}</div>
            <div style={{ fontSize: 11, color: '#A1A1AA' }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Project list ── */}
      <div style={{ background: '#fff', border: '1px solid #E8E8EC', borderRadius: 10, overflow: 'hidden' }}>
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 20px', borderBottom: '1px solid #F0F0F2',
        }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#18181B', letterSpacing: -0.2 }}>
            프로젝트 목록
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {['all', 'planning', 'active', 'completed', 'on_hold'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  padding: '4px 10px', borderRadius: 5,
                  border: `1px solid ${filterStatus === s ? '#C7D2FE' : '#E4E4E7'}`,
                  background: filterStatus === s ? '#EEF2FF' : '#fff',
                  color: filterStatus === s ? '#5E6AD2' : '#71717A',
                  fontSize: 11, cursor: 'pointer', fontFamily: FONT,
                  fontWeight: filterStatus === s ? 600 : 400,
                  transition: 'all 0.12s',
                }}
              >
                {s === 'all' ? '전체' : STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '16px 20px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#A1A1AA', fontSize: 13 }}>
              불러오는 중...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 8, opacity: 0.4 }}>📂</div>
              <div style={{ fontSize: 13, color: '#A1A1AA', marginBottom: 16 }}>프로젝트가 없습니다.</div>
              <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
                첫 프로젝트 등록
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {filtered.map(p => (
                <ProjectCard key={p.id} project={p} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <CreateProjectModal onClose={() => setShowCreateModal(false)} onCreated={handleCreated} />
      )}
    </div>
  );
};

export default DashboardPage;
