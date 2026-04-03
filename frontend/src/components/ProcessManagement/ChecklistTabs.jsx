import React from 'react';

const FONT = "'Inter', -apple-system, sans-serif";
const CATEGORY_ORDER = ['착수전', '착수', '분석설계', '개발중', '오픈전', '오픈후', '상시'];

const ChecklistTabs = ({ categories, activeCategory, onCategoryChange, progress }) => {
  return (
    <div style={{
      background: '#F2EEE9',
      border: '1px solid #DDD8D0',
      borderRadius: 10,
      overflow: 'hidden',
      fontFamily: FONT,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      <div style={{
        padding: '9px 14px 8px',
        fontSize: 10, fontWeight: 700, color: '#7A7470',
        borderBottom: '1px solid #DDD8D0',
        textTransform: 'uppercase', letterSpacing: 0.8,
        background: '#F2EEE9',
      }}>
        카테고리
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {CATEGORY_ORDER.map((catKey, idx) => {
          const cat = categories[catKey];
          if (!cat) return null;
          const isActive = activeCategory === catKey;
          const prog = progress?.categories?.[catKey]?.progress || 0;
          const isDone = prog === 100;
          const isLast = idx === CATEGORY_ORDER.filter(k => categories[k]).length - 1;

          return (
            <button
              key={catKey}
              onClick={() => onCategoryChange(catKey)}
              style={{
                display: 'block', width: '100%',
                padding: '9px 14px',
                border: 'none',
                borderBottom: isLast ? 'none' : '1px solid #DDD8D0',
                background: isActive ? 'rgba(212,97,62,0.07)' : '#F2EEE9',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background 0.12s',
                borderLeft: `3px solid ${isActive ? '#D4613E' : isDone ? '#3D8B6E' : 'transparent'}`,
                fontFamily: FONT,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
                <span style={{ fontSize: 12 }}>{cat.icon}</span>
                <span style={{
                  fontWeight: isActive ? 700 : 500,
                  fontSize: 12,
                  color: isActive ? '#D4613E' : '#111009',
                  flex: 1,
                }}>
                  {cat.label}
                </span>
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  color: isDone ? '#3D8B6E' : isActive ? '#D4613E' : '#7A7470',
                }}>
                  {isDone ? '✓' : `${prog}%`}
                </span>
              </div>
              {/* Mini progress bar */}
              <div style={{ height: 3, background: '#EDE8E2', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${prog}%`,
                  background: isDone ? '#3D8B6E' : isActive ? '#D4613E' : '#C8C2BA',
                  borderRadius: 2,
                  transition: 'width 0.4s ease',
                }} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ChecklistTabs;
