import React from 'react';

const FONT = "'Inter', -apple-system, sans-serif";
const CATEGORY_ORDER = ['착수전', '착수', '분석설계', '개발중', '오픈전', '오픈후', '상시'];

/**
 * Horizontal progress bar displayed at the top of the checklist.
 * Left: overall % + bar. Right: 7-category mini dots.
 */
const ChecklistProgress = ({ progress }) => {
  if (!progress) return null;
  const overall = progress.overall || 0;
  const cats = progress.categories || {};

  return (
    <div style={{
      background: '#F2EEE9',
      border: '1px solid #DDD8D0',
      borderRadius: 10,
      padding: '14px 20px',
      display: 'flex', alignItems: 'center', gap: 28,
      fontFamily: FONT,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      marginBottom: 16,
    }}>
      {/* Left: overall */}
      <div style={{ flexShrink: 0, minWidth: 120 }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
          marginBottom: 6,
        }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: '#7A7470', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            전체 진행률
          </span>
          <span style={{
            fontSize: 18, fontWeight: 700,
            color: overall === 100 ? '#3D8B6E' : '#111009',
            lineHeight: 1,
          }}>
            {overall}%
          </span>
        </div>
        <div style={{ height: 6, background: '#EDE8E2', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${overall}%`,
            background: overall === 100 ? '#3D8B6E' : '#D4613E',
            borderRadius: 3,
            transition: 'width 0.5s ease',
          }} />
        </div>
        {overall === 100 && (
          <div style={{ marginTop: 5, fontSize: 11, color: '#3D8B6E', fontWeight: 600 }}>
            ✓ 모든 항목 완료
          </div>
        )}
      </div>

      {/* Divider */}
      <div style={{ width: 1, height: 40, background: '#DDD8D0', flexShrink: 0 }} />

      {/* Right: per-category mini bars */}
      <div style={{ display: 'flex', gap: 14, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        {CATEGORY_ORDER.map(catKey => {
          const cat = cats[catKey];
          if (!cat) return null;
          const prog = cat.progress || 0;
          const isDone = prog === 100;
          return (
            <div key={catKey} style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 52 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 10, color: '#3D3935' }}>{cat.icon} {cat.label}</span>
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  color: isDone ? '#3D8B6E' : '#7A7470',
                  marginLeft: 4,
                }}>
                  {isDone ? '✓' : `${prog}%`}
                </span>
              </div>
              <div style={{ height: 3, background: '#EDE8E2', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${prog}%`,
                  background: isDone ? '#3D8B6E' : '#D4613E',
                  borderRadius: 2, transition: 'width 0.4s ease',
                }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ChecklistProgress;
