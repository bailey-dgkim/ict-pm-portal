import React from 'react';

const SEVERITY_STYLE = {
  critical: { bg: '#fdf2f2', border: '#E74C3C', badge: 'badge-red', label: '심각' },
  high: { bg: '#fff8f0', border: '#F39C12', badge: 'badge-yellow', label: '높음' },
  medium: { bg: '#f0f6ff', border: '#1F4E78', badge: 'badge-blue', label: '중간' },
  low: { bg: '#f0faf4', border: '#27AE60', badge: 'badge-green', label: '낮음' },
};

const RiskPanel = ({ projects }) => {
  // Collect all open risks from all projects
  const risks = [];
  (projects || []).forEach(p => {
    (p.risks || []).forEach(r => {
      if (r.status !== 'resolved') {
        risks.push({ ...r, projectName: p.name, projectId: p.id });
      }
    });
  });

  if (risks.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '30px 0', color: '#aaa', fontSize: 13 }}>
        등록된 리스크가 없습니다.
      </div>
    );
  }

  // Sort by severity
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  risks.sort((a, b) => (severityOrder[a.severity] || 2) - (severityOrder[b.severity] || 2));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
      {risks.slice(0, 8).map(risk => {
        const sev = SEVERITY_STYLE[risk.severity] || SEVERITY_STYLE.medium;
        return (
          <div key={risk.id} style={{
            background: sev.bg,
            border: `1px solid ${sev.border}`,
            borderLeft: `3px solid ${sev.border}`,
            borderRadius: 6,
            padding: '8px 12px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>{risk.title}</span>
              <span className={`badge ${sev.badge}`}>{sev.label}</span>
            </div>
            <div style={{ fontSize: 11, color: '#666' }}>
              📁 {risk.projectName} {risk.owner && `· 담당: ${risk.owner}`}
            </div>
            {risk.description && (
              <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
                {risk.description.slice(0, 80)}{risk.description.length > 80 ? '...' : ''}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default RiskPanel;
