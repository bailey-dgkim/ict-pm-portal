import React from 'react';

const CATEGORY_ORDER = ['착수전', '착수', '분석설계', '개발중', '오픈전', '오픈후', '상시'];

const ChecklistProgress = ({ progress }) => {
  if (!progress) return null;
  const overall = progress.overall || 0;
  const categories = progress.categories || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Overall */}
      <div style={{ background: '#1F4E78', borderRadius: 8, padding: '14px 16px', color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontWeight: 700, fontSize: 13 }}>전체 진행률</span>
          <span style={{ fontSize: 20, fontWeight: 800 }}>{overall}%</span>
        </div>
        <div style={{ height: 8, background: 'rgba(255,255,255,0.2)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${overall}%`, background: '#2ECC71', borderRadius: 4, transition: 'width 0.5s ease' }} />
        </div>
      </div>

      {/* Per category */}
      <div style={{ background: 'white', border: '1px solid #e8eaf0', borderRadius: 8, padding: '14px 16px' }}>
        <div style={{ fontWeight: 700, fontSize: 12, color: '#555', marginBottom: 10 }}>카테고리별 진행률</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {CATEGORY_ORDER.map(catKey => {
            const cat = categories[catKey];
            if (!cat) return null;
            return (
              <div key={catKey}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
                    <span>{cat.icon}</span>
                    <span style={{ color: '#555' }}>{cat.label}</span>
                    <span style={{ color: '#bbb', fontSize: 10 }}>({cat.answered_required}/{cat.required_items})</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: cat.progress === 100 ? '#27AE60' : cat.color }}>
                    {cat.progress}%
                  </span>
                </div>
                <div style={{ height: 5, background: '#f0f0f0', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${cat.progress}%`,
                    background: cat.progress === 100 ? '#27AE60' : cat.color,
                    borderRadius: 3,
                    transition: 'width 0.4s ease',
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ChecklistProgress;
