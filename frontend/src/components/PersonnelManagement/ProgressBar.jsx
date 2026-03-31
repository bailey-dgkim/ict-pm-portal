import React from 'react';

const MS_LABELS = [
  { key: 'hkim',        label: 'HKIM 등록',   icon: '🔑' },
  { key: 'access_card', label: '출입증 발급',  icon: '🚪' },
  { key: 'srms',        label: 'SRMS 등록',   icon: '💻' },
];

const ProgressBar = ({ overallProgress = 0, milestoneStatus = {} }) => {
  const statuses = MS_LABELS.map(m => milestoneStatus[m.key] || 'not_started');
  const completedCount = statuses.filter(s => s === 'completed').length;
  const total = statuses.length;

  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid #EEEEEE',
      borderRadius: 8,
      padding: '16px 20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      marginBottom: 24,
    }}>
      {/* 헤더 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: '#333333' }}>전체 진행률</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: '#666666' }}>
            {total}개 마일스톤 중 {completedCount}개 완료
          </span>
          <span style={{
            fontSize: 14, fontWeight: 700,
            color: overallProgress === 100 ? '#2ECC71' : '#3498DB',
          }}>
            {overallProgress}%
          </span>
        </div>
      </div>

      {/* 진행률 바 */}
      <div style={{ height: 8, background: '#F0F0F0', borderRadius: 4, overflow: 'hidden', marginBottom: 16 }}>
        <div style={{
          height: '100%',
          width: `${overallProgress}%`,
          background: overallProgress === 100 ? '#2ECC71' : '#3498DB',
          borderRadius: 4,
          transition: 'width 0.5s ease',
        }} />
      </div>

      {/* 마일스톤 3단계 표시 */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {MS_LABELS.map((m, idx) => {
          const status = statuses[idx];
          const isLast = idx === MS_LABELS.length - 1;
          const dotColor = status === 'completed' ? '#2ECC71' : status === 'in_progress' ? '#3498DB' : '#CCCCCC';
          const dotText = status === 'completed' ? '✓' : status === 'in_progress' ? '⚙' : `${idx + 1}`;

          return (
            <React.Fragment key={m.key}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: dotColor, color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 700,
                  boxShadow: status === 'in_progress' ? '0 0 0 3px rgba(52,152,219,0.25)' : 'none',
                  transition: 'all 0.3s',
                }}>
                  {dotText}
                </div>
                <div style={{ marginTop: 6, textAlign: 'center' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: dotColor }}>{m.icon} M{idx + 1}</div>
                  <div style={{ fontSize: 11, color: '#666666', whiteSpace: 'nowrap' }}>{m.label}</div>
                </div>
              </div>
              {!isLast && (
                <div style={{
                  flex: 1, height: 2, marginBottom: 28,
                  background: statuses[idx] === 'completed' ? '#2ECC71' : '#EEEEEE',
                  transition: 'background 0.3s',
                }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBar;
