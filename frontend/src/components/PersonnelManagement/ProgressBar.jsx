import React from 'react';

const MS_COLORS = {
  completed: '#2ECC71',
  in_progress: '#4A90E2',
  not_started: '#BDC3C7',
  blocked: '#E74C3C',
};

const MS_ICONS = {
  completed: '✓',
  in_progress: '◐',
  not_started: '◯',
  blocked: '✗',
};

const MS_LABELS = ['HKIM 등록', '출입증 발급', 'SRMS 등록'];

/** 마일즈스톤 전체 진행 상황 바 */
const ProgressBar = ({ overallProgress = 0, milestoneStatus = {}, currentMilestone = 1 }) => {
  const statuses = [
    milestoneStatus.hkim || 'not_started',
    milestoneStatus.access_card || 'not_started',
    milestoneStatus.srms || 'not_started',
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-md p-4">
      {/* 전체 진행률 */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-gray-600">전체 진행률</span>
        <span
          className="text-sm font-extrabold"
          style={{ color: overallProgress === 100 ? '#2ECC71' : '#4A90E2' }}
        >
          {overallProgress}%
        </span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full mb-4 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${overallProgress}%`,
            backgroundColor: overallProgress === 100 ? '#2ECC71' : '#4A90E2',
          }}
        />
      </div>

      {/* 마일즈스톤 3단계 */}
      <div className="flex items-start">
        {statuses.map((status, idx) => {
          const ms = idx + 1;
          const isActive = ms === currentMilestone;
          const color = MS_COLORS[status];
          const isLast = idx === statuses.length - 1;

          return (
            <React.Fragment key={ms}>
              <div className="flex flex-col items-center flex-1">
                {/* 원 */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all"
                  style={{
                    backgroundColor: color,
                    borderColor: isActive ? '#1F4E78' : color,
                    color: 'white',
                    boxShadow: isActive ? '0 0 0 3px rgba(31,78,120,0.2)' : 'none',
                  }}
                >
                  {MS_ICONS[status]}
                </div>
                {/* 라벨 */}
                <div className="mt-1 text-center">
                  <div
                    className="text-xs font-bold"
                    style={{ color: isActive ? '#1F4E78' : status === 'completed' ? '#27AE60' : '#888' }}
                  >
                    M{ms}
                  </div>
                  <div className="text-xs text-gray-500 whitespace-nowrap">{MS_LABELS[idx]}</div>
                </div>
              </div>
              {/* 연결선 */}
              {!isLast && (
                <div
                  className="flex-1 h-0.5 mt-4"
                  style={{
                    backgroundColor: statuses[idx] === 'completed' ? '#2ECC71' : '#E0E0E0',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBar;
