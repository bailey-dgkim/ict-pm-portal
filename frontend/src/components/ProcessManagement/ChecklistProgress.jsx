import React from 'react';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
const CATEGORY_ORDER = ['착수전', '착수', '분석설계', '개발중', '오픈전', '오픈후', '상시'];

const ChecklistProgress = ({ progress }) => {
  if (!progress) return null;
  const overall = progress.overall || 0;
  const categories = progress.categories || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: FONT }}>
      {/* Overall progress card */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #D0D7DE',
        borderRadius: 6,
        padding: '14px 16px',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'baseline', marginBottom: 8,
        }}>
          <div style={{
            fontSize: 10, fontWeight: 600, color: '#57606A',
            textTransform: 'uppercase', letterSpacing: 0.5,
          }}>
            전체 진행률
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#24292F', lineHeight: 1 }}>
            {overall}%
          </div>
        </div>
        <div style={{
          height: 6, background: '#F6F8FA', borderRadius: 3,
          overflow: 'hidden', border: '1px solid #D0D7DE',
        }}>
          <div style={{
            height: '100%', width: `${overall}%`,
            background: overall === 100 ? '#1A7F37' : '#0969DA',
            borderRadius: 3, transition: 'width 0.5s ease',
          }} />
        </div>
        {overall === 100 && (
          <div style={{ marginTop: 8, fontSize: 11, color: '#1A7F37', fontWeight: 600 }}>
            ✓ 모든 항목 완료
          </div>
        )}
      </div>

      {/* Per-category breakdown */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #D0D7DE',
        borderRadius: 6,
        padding: '12px 14px',
      }}>
        <div style={{
          fontSize: 10, fontWeight: 600, color: '#57606A',
          marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5,
        }}>
          카테고리별
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {CATEGORY_ORDER.map(catKey => {
            const cat = categories[catKey];
            if (!cat) return null;
            const isDone = cat.progress === 100;
            return (
              <div key={catKey}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', marginBottom: 4,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontSize: 11 }}>{cat.icon}</span>
                    <span style={{ fontSize: 11, color: '#24292F' }}>{cat.label}</span>
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 600,
                    color: isDone ? '#1A7F37' : '#6E7681',
                  }}>
                    {isDone ? '✓' : `${cat.progress}%`}
                  </span>
                </div>
                <div style={{
                  height: 4, background: '#F6F8FA', borderRadius: 2,
                  overflow: 'hidden', border: '1px solid #D0D7DE',
                }}>
                  <div style={{
                    height: '100%', width: `${cat.progress}%`,
                    background: isDone ? '#1A7F37' : '#0969DA',
                    borderRadius: 2, transition: 'width 0.4s ease',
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
