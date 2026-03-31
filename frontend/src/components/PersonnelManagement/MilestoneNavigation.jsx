import React from 'react';

const MILESTONES = [
  {
    num: 1, title: 'HKIM 등록', icon: '🔑',
    msKey: 'milestone_1_hkim',
    steps: [
      { step: 1, label: 'HKIM 시스템 정보 입력' },
      { step: 2, label: '개인정보동의서 원본 확인' },
    ],
  },
  {
    num: 2, title: '출입증 발급', icon: '🚪',
    msKey: 'milestone_2_access_card',
    steps: [
      { step: 1, label: '출입증 시스템 정보 입력' },
      { step: 2, label: '서약서 & 결재 확인' },
      { step: 3, label: '발급 완료 통지' },
    ],
  },
  {
    num: 3, title: 'SRMS 등록', icon: '💻',
    msKey: 'milestone_3_srms',
    steps: [
      { step: 1, label: 'SRMS 프로젝트 존재 확인' },
      { step: 2, label: '협력사 인원 정보 입력' },
      { step: 3, label: 'PC 반입 이력 입력' },
    ],
  },
];

const STATUS_CONFIG = {
  completed:   { badge: '✓ 완료',  bg: '#2ECC71', text: 'white',  border: '#2ECC71' },
  in_progress: { badge: '⚙ 진행중', bg: '#3498DB', text: 'white',  border: '#3498DB' },
  not_started: { badge: '○ 미시작', bg: '#CCCCCC', text: '#555555', border: '#CCCCCC' },
};

const MilestoneNavigation = ({
  activeMilestone,
  activeStep,
  milestoneStatus = {},
  personData,
  onStepClick,
  renderContent,
}) => {
  const statuses = [
    milestoneStatus.hkim        || 'not_started',
    milestoneStatus.access_card || 'not_started',
    milestoneStatus.srms        || 'not_started',
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {MILESTONES.map((ms, idx) => {
        const status = statuses[idx];
        const sc = STATUS_CONFIG[status] || STATUS_CONFIG.not_started;
        const isActiveMs = ms.num === activeMilestone;

        return (
          <div
            key={ms.num}
            style={{
              background: '#FFFFFF',
              border: `1px solid ${isActiveMs ? sc.border : '#EEEEEE'}`,
              borderRadius: 8,
              boxShadow: isActiveMs
                ? '0 4px 12px rgba(0,0,0,0.10)'
                : '0 2px 8px rgba(0,0,0,0.04)',
              overflow: 'hidden',
              transition: 'all 0.2s',
            }}
          >
            {/* ── 카드 헤더 ── */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              padding: '14px 20px',
              borderBottom: '1px solid #EEEEEE',
              backgroundColor: isActiveMs ? '#F8FBFF' : '#FAFAFA',
            }}>
              {/* 번호 원 */}
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                backgroundColor: sc.bg, color: sc.text,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: 14,
                marginRight: 12, flexShrink: 0,
              }}>
                {status === 'completed' ? '✓' : ms.num}
              </div>

              {/* 제목 */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#333333' }}>
                  {ms.icon} M{ms.num}. {ms.title}
                </div>
                {personData && (
                  <div style={{ fontSize: 11, color: '#999', marginTop: 2 }}>
                    {personData.id} · {personData.full_data?.basic_info?.company || ''} {personData.full_data?.basic_info?.name || ''}
                  </div>
                )}
              </div>

              {/* 상태 배지 */}
              <span style={{
                padding: '4px 12px', borderRadius: 20,
                backgroundColor: sc.bg, color: sc.text,
                fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
              }}>
                {sc.badge}
              </span>
            </div>

            {/* ── 세부 스텝 목록 ── */}
            <div style={{ padding: '12px 20px 16px' }}>
              {ms.steps.map(({ step, label }) => {
                const stepData = personData?.full_data?.[ms.msKey]?.[`step_${step}`] || {};
                const stepStatus = stepData.status || 'not_started';
                const isCurrentStep = isActiveMs && step === activeStep;
                const isDone = stepStatus === 'completed';

                const dotColor = isDone
                  ? '#2ECC71'
                  : isCurrentStep ? '#3498DB' : '#CCCCCC';

                return (
                  <React.Fragment key={step}>
                    {/* 스텝 행 */}
                    <div
                      onClick={() => onStepClick && onStepClick(ms.num, step)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '8px 12px', borderRadius: 6, marginBottom: 4,
                        cursor: 'pointer',
                        backgroundColor: isCurrentStep ? '#EBF5FF' : 'transparent',
                        border: `1px solid ${isCurrentStep ? '#3498DB' : 'transparent'}`,
                        transition: 'all 0.15s',
                      }}
                    >
                      {/* 상태 원 */}
                      <div style={{
                        width: 20, height: 20, borderRadius: '50%',
                        backgroundColor: dotColor, flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        border: isDone || isCurrentStep ? 'none' : `2px solid ${dotColor}`,
                      }}>
                        {isDone && (
                          <svg width="10" height="10" fill="white" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                        {isCurrentStep && !isDone && (
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'white' }} />
                        )}
                      </div>

                      {/* 라벨 */}
                      <span style={{
                        fontSize: 13, flex: 1,
                        color: isCurrentStep ? '#1A6BB5' : isDone ? '#27AE60' : '#555555',
                        fontWeight: isCurrentStep ? 600 : 400,
                      }}>
                        {ms.num}-{step}. {label}
                      </span>

                      {/* 완료일 */}
                      {isDone && stepData.completed_date && (
                        <span style={{ fontSize: 11, color: '#27AE60' }}>
                          {stepData.completed_date}
                        </span>
                      )}
                      {isCurrentStep && !isDone && (
                        <span style={{ fontSize: 11, color: '#3498DB', fontWeight: 600 }}>진행중</span>
                      )}
                    </div>

                    {/* 인라인 콘텐츠 (활성 스텝) */}
                    {isCurrentStep && renderContent && (
                      <div style={{
                        margin: '0 0 8px 32px',
                        padding: '16px',
                        background: '#F8FBFF',
                        borderRadius: 6,
                        border: '1px solid #D0E8FF',
                      }}>
                        {renderContent(ms.num, step)}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MilestoneNavigation;
