import React from 'react';

const MILESTONES = [
  {
    num: 1,
    title: 'HKIM 등록',
    icon: '🔑',
    steps: ['DM 이메일 → 정보 입력', '개인정보동의서 확인'],
  },
  {
    num: 2,
    title: '출입증 발급',
    icon: '🚪',
    steps: ['DM 이메일 → 정보 입력', '서약서 & 결재', 'IT팀 발급 완료 통지'],
  },
  {
    num: 3,
    title: 'SRMS 등록',
    icon: '💻',
    steps: ['프로젝트 존재 확인', '협력사 인원 정보', '반입 이력 입력'],
  },
];

const STATUS_COLOR = {
  completed: { bg: '#2ECC71', text: 'white' },
  in_progress: { bg: '#4A90E2', text: 'white' },
  not_started: { bg: '#ECF0F1', text: '#888' },
  blocked: { bg: '#E74C3C', text: 'white' },
};

const MilestoneNavigation = ({
  currentMilestone,
  currentStep,
  milestoneStatus = {},
  onMilestoneClick,
  personData,
}) => {
  const statuses = [
    milestoneStatus.hkim || 'not_started',
    milestoneStatus.access_card || 'not_started',
    milestoneStatus.srms || 'not_started',
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-md overflow-hidden mb-3">
      <div
        className="px-4 py-2.5 font-bold text-sm text-white flex items-center gap-2"
        style={{ backgroundColor: '#1F4E78' }}
      >
        <span>📋</span>
        <span>진행 마일즈스톤</span>
        {personData && (
          <span className="ml-auto text-blue-200 text-xs font-normal">
            {personData.id}
          </span>
        )}
      </div>

      <div className="flex divide-x divide-gray-100">
        {MILESTONES.map((ms, idx) => {
          const status = statuses[idx];
          const isActive = ms.num === currentMilestone;
          const sc = STATUS_COLOR[status];
          const isClickable = status !== 'not_started' || ms.num === 1;

          return (
            <button
              key={ms.num}
              onClick={() => isClickable && onMilestoneClick && onMilestoneClick(ms.num)}
              className="flex-1 text-left p-3 transition-colors"
              style={{
                backgroundColor: isActive ? '#EBF4FF' : 'white',
                cursor: isClickable ? 'pointer' : 'default',
                borderBottom: isActive ? '2px solid #1F4E78' : '2px solid transparent',
              }}
            >
              {/* 헤더 */}
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                  style={{ backgroundColor: sc.bg, color: sc.text }}
                >
                  {status === 'completed' ? '✓' : status === 'blocked' ? '✗' : ms.num}
                </div>
                <div>
                  <div
                    className="text-xs font-bold"
                    style={{ color: isActive ? '#1F4E78' : '#555' }}
                  >
                    {ms.icon} {ms.title}
                  </div>
                  <div
                    className="text-xs px-1.5 rounded"
                    style={{
                      backgroundColor: sc.bg,
                      color: sc.text,
                      display: 'inline-block',
                      fontSize: 10,
                    }}
                  >
                    {status === 'completed' ? '완료' : status === 'in_progress' ? '진행중' : status === 'blocked' ? '차단' : '미시작'}
                  </div>
                </div>
              </div>

              {/* 하위 단계 */}
              <div className="space-y-0.5">
                {ms.steps.map((stepLabel, si) => {
                  const stepNum = si + 1;
                  const msKey = ['milestone_1_hkim', 'milestone_2_access_card', 'milestone_3_srms'][idx];
                  const stepStatus = personData?.full_data?.[msKey]?.[`step_${stepNum}`]?.status || 'not_started';
                  const isCurrentStep = isActive && stepNum === currentStep;

                  return (
                    <div
                      key={si}
                      className="flex items-center gap-1.5"
                      style={{ opacity: status === 'not_started' ? 0.5 : 1 }}
                    >
                      <div
                        className="w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: stepStatus === 'completed' ? '#2ECC71' : isCurrentStep ? '#4A90E2' : 'transparent',
                          borderColor: stepStatus === 'completed' ? '#2ECC71' : isCurrentStep ? '#4A90E2' : '#CCC',
                        }}
                      >
                        {stepStatus === 'completed' && (
                          <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <span
                        className="text-xs truncate"
                        style={{ color: isCurrentStep ? '#1F4E78' : stepStatus === 'completed' ? '#27AE60' : '#888', fontWeight: isCurrentStep ? 700 : 400 }}
                      >
                        {stepNum}-{si + 1}. {stepLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MilestoneNavigation;
