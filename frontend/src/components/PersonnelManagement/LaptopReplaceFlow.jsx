import React, { useState } from 'react';
import CardFlow from './CardFlow';

const STEPS = [
  {
    id: 'person',
    title: '인원 선택',
    question: '노트북 교체할 인원을 선택하세요.',
    type: 'person_select',
  },
  {
    id: 'new_pc_receipt',
    title: '신규 PC 수령 여부',
    question: '신규 PC를 수령했나요?',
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
        message: '먼저 신규 PC를 수령해두세요.',
      },
    },
  },
  {
    id: 'approval_draft',
    title: '바로결재 초안 작성',
    question: '바로결재 초안을 작성했나요?',
    type: 'yes_no',
    conditional: {
      yes: {
        type: 'info',
        message: '양식 내용은 추후 제공될 예정입니다.',
      },
    },
  },
  {
    id: 'new_pc_method',
    title: '신규 PC 입고 방식',
    question: '신규 PC 입고를 어떤 방식으로 수행했나요?',
    type: 'choice',
    choices: [
      { val: 'quick', label: '퀵서비스' },
      { val: 'visit', label: '직접 방문' },
    ],
  },
  {
    id: 'new_pc_confirm',
    title: '신규 PC 입고 절차 완료',
    question: '신규 PC 입고절차가 마무리되어 수령했나요?',
    type: 'yes_no',
  },
  {
    id: 'new_pc_delivery',
    title: '신규 PC 당사자 전달',
    question: '신규 PC를 당사자에게 전달했나요?',
    type: 'yes_no',
  },
  {
    id: 'old_pc_srms',
    title: '기존 PC SRMS 반출처리',
    question: '기존 PC를 SRMS에서 반출처리 했나요?',
    type: 'yes_no',
    note: '사유: 기존 PC 수리 및 교체로 SRMS에서 신청',
  },
  {
    id: 'old_pc_receipt',
    title: '기존 PC 수령 여부',
    question: '기존 PC를 수령했나요?',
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
        message: '먼저 기존 PC를 수령해두세요.',
      },
    },
  },
  {
    id: 'old_pc_method',
    title: '기존 PC 반출 방식',
    question: '기존 PC 반출절차를 어떤 방식으로 수행했나요?',
    type: 'choice',
    choices: [
      { val: 'quick', label: '퀵서비스' },
      { val: 'visit', label: '직접 방문' },
    ],
  },
  {
    id: 'old_pc_export_confirm',
    title: '기존 PC 반출 절차 완료',
    question: '기존 PC 반출절차가 마무리되어 수령했나요?',
    type: 'yes_no',
  },
  {
    id: 'itsm',
    title: 'ITSM 신청',
    question: 'ITSM을 통해 기존 PC 정보를 신규 PC 정보로 신청했나요?',
    type: 'yes_no',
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
      <div style={{ fontWeight: 800, fontSize: 15 }}>💻 노트북 교체 절차</div>
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 3 }}>
        체계적인 노트북 교체를 위한 11단계 체크리스트
      </div>
    </div>
    <div style={{ padding: '24px 20px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
        {[
          '인원 선택',
          '신규 PC 수령 및 보관',
          '바로결재 초안 작성',
          '신규 PC 입고 및 전달',
          '기존 PC SRMS 반출처리',
          '기존 PC 수령 및 반출',
          'ITSM 신청',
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
        노트북 교체 시작하기 →
      </button>
    </div>
  </div>
);

const LaptopReplaceFlow = ({ initialPerson }) => {
  const [started, setStarted] = useState(!!initialPerson);

  if (!started) {
    return <LandingCard onStart={() => setStarted(true)} />;
  }

  return (
    <CardFlow
      title="노트북 교체 절차"
      icon="💻"
      steps={STEPS}
      initialPerson={initialPerson}
    />
  );
};

export default LaptopReplaceFlow;
