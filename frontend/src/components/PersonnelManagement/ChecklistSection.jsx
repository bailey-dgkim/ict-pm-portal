import React from 'react';

const ChecklistSection = ({
  items = [],
  values = {},
  onChange,
  title = '체크리스트',
  requiredAll = true,
}) => {
  const allChecked = items.every(item => values[item.key]);
  const checkedCount = items.filter(item => values[item.key]).length;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1A1716', margin: 0 }}>{title}</h3>
        <span style={{ fontSize: 12, color: '#9B938C' }}>
          {checkedCount} / {items.length}
          {requiredAll && (
            <span style={{ marginLeft: 8, fontWeight: 700, color: allChecked ? '#3D8B6E' : '#A8780A' }}>
              {allChecked ? '완료' : '미완료'}
            </span>
          )}
        </span>
      </div>

      {/* 진행 바 */}
      <div style={{ height: 4, background: '#DDD8D0', borderRadius: 4, marginBottom: 12, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%', borderRadius: 4, transition: 'width 0.3s',
            width: `${(checkedCount / items.length) * 100}%`,
            background: allChecked ? '#3D8B6E' : '#111009',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map((item, idx) => {
          const checked = !!values[item.key];
          return (
            <label
              key={item.key}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: 12, borderRadius: 6, cursor: 'pointer',
                userSelect: 'none',
                background: checked ? '#EDE8E2' : '#F2EEE9',
                border: `1px solid ${checked ? '#C8C2BA' : '#DDD8D0'}`,
                transition: 'all 0.15s',
              }}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={e => onChange && onChange(item.key, e.target.checked)}
                style={{ width: 16, height: 16, accentColor: '#111009', marginTop: 1, flexShrink: 0 }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    width: 20, height: 20, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, flexShrink: 0,
                    backgroundColor: checked ? '#3D8B6E' : '#DDD8D0',
                    color: checked ? 'white' : '#9B938C',
                  }}>
                    {checked ? '✓' : idx + 1}
                  </span>
                  <span style={{
                    fontSize: 13, fontWeight: 600,
                    color: checked ? '#3D8B6E' : '#1A1716',
                    textDecoration: checked ? 'line-through' : 'none',
                    textDecorationColor: '#9B938C',
                  }}>
                    {item.label}
                  </span>
                </div>
                {item.description && (
                  <p style={{ fontSize: 11, color: '#9B938C', margin: '4px 0 0 28px' }}>{item.description}</p>
                )}
              </div>
              {checked && (
                <span className="badge badge-green" style={{ flexShrink: 0 }}>완료</span>
              )}
            </label>
          );
        })}
      </div>

      {requiredAll && !allChecked && (
        <div style={{
          marginTop: 12, fontSize: 12, color: '#A8780A',
          background: 'rgba(168,120,10,0.08)', border: '1px solid rgba(168,120,10,0.25)',
          borderRadius: 6, padding: '8px 12px',
        }}>
          모든 항목을 체크해야 다음 단계로 진행할 수 있습니다.
        </div>
      )}
    </div>
  );
};

export default ChecklistSection;
