import React from 'react';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
const CATEGORY_ORDER = ['착수전', '착수', '분석설계', '개발중', '오픈전', '오픈후', '상시'];

const ChecklistTabs = ({ categories, activeCategory, onCategoryChange, progress }) => {
  return (
    <div style={{
      background: '#FFFFFF', border: '1px solid #D0D7DE',
      borderRadius: 6, overflow: 'hidden',
      fontFamily: FONT,
    }}>
      <div style={{
        padding: '9px 12px 8px',
        fontSize: 10, fontWeight: 600, color: '#57606A',
        borderBottom: '1px solid #D0D7DE',
        textTransform: 'uppercase', letterSpacing: 0.5,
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
                padding: '9px 12px',
                border: 'none',
                borderBottom: isLast ? 'none' : '1px solid #D0D7DE',
                background: isActive ? '#F0F6FC' : '#FFFFFF',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background 0.15s',
                borderLeft: `3px solid ${isActive ? '#0969DA' : isDone ? '#1A7F37' : 'transparent'}`,
                fontFamily: FONT,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 5 }}>
                <span style={{ fontSize: 12 }}>{cat.icon}</span>
                <span style={{
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 12,
                  color: isActive ? '#0969DA' : '#24292F',
                  flex: 1,
                }}>
                  {cat.label}
                </span>
                <span style={{
                  fontSize: 10, fontWeight: 600,
                  color: isDone ? '#1A7F37' : (isActive ? '#0969DA' : '#6E7681'),
                }}>
                  {isDone ? '✓' : `${prog}%`}
                </span>
              </div>
              {/* Mini progress bar */}
              <div style={{
                height: 3, background: '#D0D7DE', borderRadius: 2, overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%',
                  width: `${prog}%`,
                  background: isDone ? '#1A7F37' : (isActive ? '#0969DA' : '#D0D7DE'),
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
