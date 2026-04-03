import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectApi } from '../../api/projectApi';

const FONT = "'Inter', -apple-system, sans-serif";

const STATUS_LABELS = {
  planning:  { label: '계획',   badge: 'badge-gray' },
  active:    { label: '진행중', badge: 'badge-blue' },
  completed: { label: '완료',   badge: 'badge-green' },
  on_hold:   { label: '보류',   badge: 'badge-yellow' },
};

const PROJECT_TYPES = [
  {
    id: 'system_reform',
    tag: '개편 · 통합',
    title: '시스템 개편/통합',
    description: '기존 시스템의 구조를 재편하거나 두 개 이상의 시스템을 하나로 통합하는 프로젝트입니다. 마이그레이션, 아키텍처 변경이 주요 작업입니다.',
  },
  {
    id: 'new_dev',
    tag: '신규 개발',
    title: '신규 개발',
    description: '처음부터 새로운 시스템 또는 서비스를 구축하는 프로젝트입니다. 요구사항 분석부터 설계, 개발, 오픈까지 전체 사이클을 포함합니다.',
  },
  {
    id: 'improvement',
    tag: '기능 개선',
    title: '시스템 개선',
    description: '운영 중인 시스템의 기능을 개선하거나 성능·안정성을 높이는 프로젝트입니다. 유지보수 및 고도화 작업이 중심입니다.',
  },
];

// ── TypeCard (Anthropic Latest-releases style) ────────────────────────────────

const TypeCard = ({ type, onSelect }) => {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov ? '#DDD5C6' : '#E6DCCE',
        border: `1px solid ${hov ? '#B5AAA0' : '#C4BAB0'}`,
        borderRadius: 16,
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'all 0.2s',
        transform: hov ? 'translateY(-4px)' : 'none',
        boxShadow: hov ? '0 12px 32px rgba(0,0,0,0.10)' : '0 1px 4px rgba(0,0,0,0.06)',
      }}
      onClick={() => onSelect(type)}
    >
      <div style={{ padding: '28px 28px 24px', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Tag */}
        <div style={{
          fontSize: 10, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase',
          color: '#7A7470',
        }}>
          {type.tag}
        </div>

        {/* Title */}
        <div style={{
          fontSize: 20, fontWeight: 700, color: '#111009', letterSpacing: -0.5, lineHeight: 1.2,
        }}>
          {type.title}
        </div>

        {/* Description */}
        <div style={{
          fontSize: 13, color: '#3D3935', lineHeight: 1.7, flex: 1,
        }}>
          {type.description}
        </div>

        {/* CTA */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 12, fontWeight: 600,
          color: hov ? '#111009' : '#9B938C',
          transition: 'color 0.15s',
          paddingTop: 12,
          borderTop: '1px solid #C4BAB0',
        }}>
          이 유형으로 시작
          <span style={{
            display: 'inline-block',
            transform: hov ? 'translateX(4px)' : 'translateX(0)',
            transition: 'transform 0.2s',
          }}>→</span>
        </div>
      </div>
    </div>
  );
};

// ── TypeSelectView ─────────────────────────────────────────────────────────────

const TypeSelectView = ({ onTypeSelect, onBack }) => (
  <div style={{ fontFamily: FONT }}>
    {/* Back link */}
    <button
      onClick={onBack}
      style={{
        background: 'none', border: 'none', cursor: 'pointer',
        fontSize: 12, color: '#7A7470', padding: 0, marginBottom: 32,
        display: 'flex', alignItems: 'center', gap: 4,
      }}
    >
      ← 돌아가기
    </button>

    {/* Section header */}
    <div style={{ marginBottom: 36, textAlign: 'center' }}>
      <div style={{
        fontSize: 11, fontWeight: 700, color: '#7A7470', letterSpacing: 2.5,
        textTransform: 'uppercase', marginBottom: 12,
      }}>
        New Project
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: '#111009', letterSpacing: -0.8, marginBottom: 10 }}>
        프로젝트 유형을 선택하세요
      </div>
      <div style={{ fontSize: 14, color: '#7A7470', maxWidth: 480, margin: '0 auto', lineHeight: 1.6 }}>
        프로젝트 성격에 맞는 유형을 선택하면 최적화된 체크리스트가 제공됩니다.
      </div>
    </div>

    {/* 3-column cards */}
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 20,
    }}>
      {PROJECT_TYPES.map(type => (
        <TypeCard key={type.id} type={type} onSelect={onTypeSelect} />
      ))}
    </div>
  </div>
);

// ── NameInputView ──────────────────────────────────────────────────────────────

const NameInputView = ({ selectedType, onCreated, onBack }) => {
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) { setError('프로젝트명을 입력해주세요.'); return; }
    setCreating(true); setError('');
    try {
      const res = await projectApi.create({
        name: name.trim(),
        status: 'planning',
        project_type: selectedType.id,
      });
      onCreated(res.data.project);
    } catch (e) {
      setError(e.response?.data?.detail || e.message || '생성 중 오류가 발생했습니다.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div style={{ fontFamily: FONT, maxWidth: 520, margin: '0 auto' }}>
      <button
        onClick={onBack}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 12, color: '#7A7470', padding: 0, marginBottom: 32,
          display: 'flex', alignItems: 'center', gap: 4,
        }}
      >
        ← 유형 다시 선택
      </button>

      {/* Selected type indicator */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24,
        padding: '12px 16px',
        background: '#E6DCCE',
        border: '1px solid #C4BAB0',
        borderRadius: 10,
      }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#7A7470', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 2 }}>
            {selectedType.tag}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#111009' }}>{selectedType.title}</div>
        </div>
      </div>

      {/* Name input */}
      <div style={{ marginBottom: 16 }}>
        <label className="form-label required">프로젝트명</label>
        <input
          className="form-input"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCreate()}
          placeholder="예: 판매시스템 고도화 프로젝트"
          autoFocus
        />
        {error && (
          <div style={{
            marginTop: 8, fontSize: 12, color: '#9A2A1C',
            background: 'rgba(196,75,61,0.08)', border: '1px solid rgba(196,75,61,0.25)',
            borderRadius: 6, padding: '7px 12px',
          }}>
            {error}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn-primary" onClick={handleCreate} disabled={creating} style={{ flex: 1, padding: '11px', fontSize: 13, fontWeight: 700 }}>
          {creating ? '생성 중...' : '프로젝트 생성 →'}
        </button>
      </div>
    </div>
  );
};

// ── LandingView (no projects exist) ───────────────────────────────────────────

const LandingView = ({ onStart }) => (
  <div style={{ textAlign: 'center', padding: '64px 0 48px', fontFamily: FONT }}>
    <div style={{ fontSize: 11, fontWeight: 700, color: '#7A7470', letterSpacing: 2.5, textTransform: 'uppercase', marginBottom: 16 }}>
      Getting Started
    </div>
    <div style={{ fontSize: 24, fontWeight: 700, color: '#111009', letterSpacing: -0.6, marginBottom: 12 }}>
      프로젝트 등록을 먼저 시작해주세요.
    </div>
    <div style={{ fontSize: 14, color: '#7A7470', lineHeight: 1.7, maxWidth: 360, margin: '0 auto 36px' }}>
      PM 체크리스트를 활용하려면 프로젝트를 먼저 등록해야 합니다.
      유형별 맞춤 체크리스트가 제공됩니다.
    </div>
    <button className="btn-primary" onClick={onStart} style={{ padding: '12px 28px', fontSize: 14, fontWeight: 700 }}>
      프로젝트 등록 시작 →
    </button>
  </div>
);

// ── ProjectListView (projects exist) ──────────────────────────────────────────

const ProjectCard = ({ project: p, si, onClick }) => {
  const [hov, setHov] = useState(false);
  const typeInfo = PROJECT_TYPES.find(t => t.id === p.project_type);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        border: `1px solid ${hov ? '#B5AAA0' : '#C4BAB0'}`,
        borderRadius: 12,
        padding: '16px 18px',
        background: hov ? '#DDD5C6' : '#E6DCCE',
        cursor: 'pointer',
        transition: 'all 0.18s',
        transform: hov ? 'translateY(-2px)' : 'none',
        boxShadow: hov ? '0 8px 24px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.05)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {typeInfo && (
            <span style={{
              fontSize: 9, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase',
              color: '#7A7470',
              borderRadius: 10, padding: '2px 0',
            }}>
              {typeInfo.tag}
            </span>
          )}
          <span style={{ fontSize: 10, color: '#B5AAA0', fontFamily: 'monospace' }}>{p.id}</span>
        </div>
        <span className={`badge ${si.badge}`}>{si.label}</span>
      </div>
      <div style={{ fontWeight: 700, fontSize: 14, color: '#111009', marginBottom: 4, letterSpacing: -0.2 }}>
        {p.name}
      </div>
      {p.pm_name && (
        <div style={{ fontSize: 11, color: '#7A7470' }}>{p.pm_name}</div>
      )}
    </div>
  );
};

// ── Main ProjectSelector ───────────────────────────────────────────────────────

const ProjectSelector = ({ selectedId }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  // phase: 'list' | 'type-select' | 'name-input'
  const [phase, setPhase] = useState('list');
  const [selectedType, setSelectedType] = useState(null);

  useEffect(() => {
    projectApi.getAll()
      .then(res => setProjects(res.data.projects || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    setPhase('name-input');
  };

  const handleCreated = (project) => {
    navigate(`/process/${project.id}`);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 0', color: '#7A7470', fontFamily: FONT }}>
        <div className="spinner" style={{ margin: '0 auto 12px' }} />
        <div style={{ fontSize: 13 }}>로딩 중...</div>
      </div>
    );
  }

  // Type selection view
  if (phase === 'type-select') {
    return (
      <TypeSelectView
        onTypeSelect={handleTypeSelect}
        onBack={() => setPhase('list')}
      />
    );
  }

  // Name input view
  if (phase === 'name-input' && selectedType) {
    return (
      <NameInputView
        selectedType={selectedType}
        onCreated={handleCreated}
        onBack={() => setPhase('type-select')}
      />
    );
  }

  // Empty state (no projects) — show landing
  if (projects.length === 0) {
    return (
      <div style={{ fontFamily: FONT }}>
        <LandingView onStart={() => setPhase('type-select')} />
      </div>
    );
  }

  // Project list
  return (
    <div style={{ fontFamily: FONT }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#7A7470', letterSpacing: 2.5, textTransform: 'uppercase', marginBottom: 6 }}>
            Process Management
          </div>
          <div style={{ fontWeight: 700, fontSize: 18, color: '#111009', letterSpacing: -0.4 }}>
            프로젝트 선택
          </div>
        </div>
        <button className="btn-primary" onClick={() => setPhase('type-select')}>+ 새 프로젝트</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {projects.map(p => {
          const si = STATUS_LABELS[p.status] || STATUS_LABELS.planning;
          return (
            <ProjectCard
              key={p.id}
              project={p}
              si={si}
              isSelected={p.id === selectedId}
              onClick={() => navigate(`/process/${p.id}`)}
            />
          );
        })}
      </div>
    </div>
  );
};

export default ProjectSelector;
