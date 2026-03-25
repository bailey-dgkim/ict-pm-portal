import React from 'react';
import { useNavigate } from 'react-router-dom';

const STATUS_LABELS = {
  planning: { label: '계획', badge: 'badge-gray' },
  active: { label: '진행중', badge: 'badge-blue' },
  completed: { label: '완료', badge: 'badge-green' },
  on_hold: { label: '보류', badge: 'badge-yellow' },
};

const ProjectCard = ({ project, onDelete }) => {
  const navigate = useNavigate();
  const statusInfo = STATUS_LABELS[project.status] || STATUS_LABELS.planning;

  return (
    <div
      className="card"
      style={{ cursor: 'pointer', transition: 'box-shadow 0.2s' }}
      onClick={() => navigate(`/process/${project.id}`)}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(31,78,120,0.15)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = ''}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 11, color: '#999', marginBottom: 2 }}>{project.id}</div>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#1a1a2e' }}>{project.name}</div>
        </div>
        <span className={`badge ${statusInfo.badge}`}>{statusInfo.label}</span>
      </div>

      {/* Description */}
      {project.description && (
        <div style={{ fontSize: 12, color: '#666', marginBottom: 10, lineHeight: 1.5 }}>
          {project.description.length > 60 ? project.description.slice(0, 60) + '...' : project.description}
        </div>
      )}

      {/* Meta */}
      <div style={{ display: 'flex', gap: 12, fontSize: 11, color: '#888', marginBottom: 12 }}>
        {project.pm_name && <span>👤 {project.pm_name}</span>}
        {project.client && <span>🏢 {project.client}</span>}
        {project.start_date && <span>📅 {project.start_date}</span>}
      </div>

      {/* Progress */}
      {project.checklist_progress !== undefined && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4, color: '#666' }}>
            <span>체크리스트 진행률</span>
            <span style={{ fontWeight: 600, color: '#1F4E78' }}>{project.checklist_progress}%</span>
          </div>
          <div className="progress-bar-container" style={{ height: 6 }}>
            <div
              className="progress-bar-fill"
              style={{ width: `${project.checklist_progress}%`, backgroundColor: '#1F4E78', height: 6 }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTop: '1px solid #f0f0f0' }}>
        <span style={{ fontSize: 11, color: '#aaa' }}>{project.updated_at?.slice(0, 10) || ''}</span>
        <button
          onClick={e => { e.stopPropagation(); onDelete && onDelete(project.id); }}
          style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }}
          title="삭제"
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default ProjectCard;
