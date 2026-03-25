import React from 'react';

const CATEGORY_ORDER = ['착수전', '착수', '분석설계', '개발중', '오픈전', '오픈후', '상시'];

const ChecklistTabs = ({ categories, activeCategory, onCategoryChange, progress }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {CATEGORY_ORDER.map(catKey => {
        const cat = categories[catKey];
        if (!cat) return null;
        const isActive = activeCategory === catKey;
        const prog = progress?.categories?.[catKey]?.progress || 0;

        return (
          <button
            key={catKey}
            onClick={() => onCategoryChange(catKey)}
            style={{
              display: 'block',
              width: '100%',
              padding: '10px 12px',
              borderRadius: 6,
              border: '1px solid',
              borderColor: isActive ? cat.color : '#e8eaf0',
              background: isActive ? cat.color : 'white',
              color: isActive ? 'white' : '#444',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <span style={{ fontSize: 14 }}>{cat.icon}</span>
              <span style={{ fontWeight: isActive ? 700 : 500, fontSize: 12 }}>{cat.label}</span>
              <span style={{
                marginLeft: 'auto',
                fontSize: 11,
                fontWeight: 700,
                color: isActive ? 'rgba(255,255,255,0.9)' : (prog === 100 ? '#27AE60' : '#888'),
              }}>
                {prog}%
              </span>
            </div>
            {/* Mini progress bar */}
            <div style={{ height: 3, background: isActive ? 'rgba(255,255,255,0.3)' : '#f0f0f0', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${prog}%`,
                background: isActive ? 'rgba(255,255,255,0.8)' : cat.color,
                borderRadius: 2,
                transition: 'width 0.4s ease',
              }} />
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default ChecklistTabs;
