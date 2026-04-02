import React, { useState } from 'react';
import CardFlow from './CardFlow';

const STEPS = [
  {
    id: 'person',
    title: '인원 선택',
    question: '퇴소할 인원을 선택하세요.',
    type: 'person_select',
  },
  {
    id: 'pc_receipt',
    title: 'PC 수령 여부',
    question: '퇴소 전 점검 받을 PC를 수령했나요?',
    type: 'yes_no',
    conditional: {
      yes: {
        type: 'input',
        message: 'PC를 어디에 보관해둔지 기록해두세요!',
        inputLabel: 'PC 보관 위치',
        inputPlaceholder: '예: A동 1층 물품보관함 3번',
      },
      no: {
        type: 'warning',
        message: '먼저 PC를 수령해두세요.',
      },
    },
  },
  {
    id: 'srms_export',
    title: 'SRMS PC 반출 신청',
    question: 'SRMS에서 PC 반출 신청을 수행했나요?',
    type: 'yes_no',
  },
  {
    id: 'export_method',
    title: '반출 PC 입고 방식',
    question: '반출 PC 입고를 어떤 방식으로 수행했나요?',
    type: 'choice',
    choices: [
      { val: 'quick',  label: '퀵서비스' },
      { val: 'visit',  label: '직접 방문' },
    ],
    conditional: {
      quick: {
        type: 'button',
        message: '퀵서비스 이용 시 담당 이메일 발송이 필요합니다.',
        buttonLabel: '이메일 송부하기',
        emailTo: 'donggun.kim@hyundai.com',
      },
      visit: {
        type: 'select',
        selectLabel: '방문 장소 선택',
        options: ['강남', '양재'],
      },
    },
  },
  {
    id: 'pc_inspection',
    title: '반출 PC 점검 완료',
    question: '반출 PC 점검이 완료되어 수령했나요?',
    type: 'yes_no',
  },
  {
    id: 'pc_delivery',
    title: 'PC 당사자 전달',
    question: '반출 PC를 당사자에게 전달했나요?',
    type: 'yes_no',
  },
  {
    id: 'z_account',
    title: 'Z 계정 삭제',
    question: 'HKIM에서 Z 계정을 삭제했나요?',
    type: 'yes_no',
  },
  {
    id: 'badge_receipt',
    title: '출입증 수령',
    question: '출입증을 당사자로부터 수령했나요?',
    type: 'yes_no',
  },
  {
    id: 'badge_number',
    title: '출입증 번호 입력 및 제출',
    question: '출입증 번호를 입력하고 제출하세요.',
    type: 'submit',
    inputLabel: '출입증 번호',
    inputPlaceholder: '출입증 번호를 입력하세요',
    submitLabel: '제출하기',
    submitNote: '제출 시 담당자에게 자동으로 이메일이 발송됩니다. (기능 준비 중)',
  },
];

// Landing page shown before starting the flow
const LandingCard = ({ onStart }) => (
  <div style={{
    maxWidth: 520, margin: '0 auto',
    background: '#FFFFFF', border: '1px solid #EEEEEE',
    borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  }}>
    <div style={{ padding: '16px 20px', background: '#2C3E50', color: 'white' }}>
      <div style={{ fontWeight: 800, fontSize: 15 }}>🚪 퇴소 절차</div>
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 3 }}>
        체계적인 퇴소 처리를 위한 9단계 체크리스트
      </div>
    </div>
    <div style={{ padding: '24px 20px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
        {[
          '인원 선택',
          'PC 수령 및 반출 신청',
          '반출 PC 입고 방식 선택',
          'PC 점검 및 당사자 전달',
          'Z 계정 삭제',
          '출입증 수령 및 제출',
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#444' }}>
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: '#F0F4F8', color: '#2C3E50',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, flexShrink: 0,
            }}>
              {i + 1}
            </div>
            {item}
          </div>
        ))}
      </div>
      <button
        onClick={onStart}
        style={{
          width: '100%', padding: '12px', borderRadius: 6,
          background: '#2C3E50', color: 'white',
          border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer',
        }}
      >
        퇴소 절차 시작하기 →
      </button>
    </div>
  </div>
);

const OffboardingFlow = ({ initialPerson }) => {
  const [started, setStarted] = useState(!!initialPerson);

  if (!started) {
    return <LandingCard onStart={() => setStarted(true)} />;
  }

  return (
    <CardFlow
      title="퇴소 절차"
      icon="🚪"
      steps={STEPS}
      initialPerson={initialPerson}
    />
  );
};

export default OffboardingFlow;
