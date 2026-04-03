import React, { useState } from 'react';
import CardFlow from './CardFlow';

const STEPS = [
  { id: 'person', title: '인원 선택', question: '노트북 교체할 인원을 선택하세요.', type: 'person_select' },
  {
    id: 'new_pc_receipt', title: '신규 PC 수령 여부', question: '신규 PC를 수령했나요?', type: 'yes_no',
    conditional: {
      yes: { type: 'input', message: 'PC를 어디에 보관해둔지 기록해두세요!', inputLabel: 'PC 보관 위치', inputPlaceholder: '예: A동 1층 물품보관함 3번' },
      no:  { type: 'warning', message: '먼저 신규 PC를 수령해두세요.' },
    },
  },
  {
    id: 'approval_draft', title: '바로결재 초안 작성', question: '바로결재 초안을 작성했나요?', type: 'yes_no',
    conditional: { yes: { type: 'info', message: '양식 내용은 추후 제공될 예정입니다.' } },
  },
  {
    id: 'new_pc_method', title: '신규 PC 입고 방식', question: '신규 PC 입고를 어떤 방식으로 수행했나요?',
    type: 'choice',
    choices: [{ val: 'quick', label: '퀵서비스' }, { val: 'visit', label: '직접 방문' }],
  },
  { id: 'new_pc_confirm', title: '신규 PC 입고 절차 완료', question: '신규 PC 입고절차가 마무리되어 수령했나요?', type: 'yes_no' },
  { id: 'new_pc_delivery', title: '신규 PC 당사자 전달', question: '신규 PC를 당사자에게 전달했나요?', type: 'yes_no' },
  { id: 'old_pc_srms', title: '기존 PC SRMS 반출처리', question: '기존 PC를 SRMS에서 반출처리 했나요?', type: 'yes_no', note: '사유: 기존 PC 수리 및 교체로 SRMS에서 신청' },
  {
    id: 'old_pc_receipt', title: '기존 PC 수령 여부', question: '기존 PC를 수령했나요?', type: 'yes_no',
    conditional: {
      yes: { type: 'input', message: 'PC를 어디에 보관해둔지 기록해두세요!', inputLabel: 'PC 보관 위치', inputPlaceholder: '예: A동 1층 물품보관함 3번' },
      no:  { type: 'warning', message: '먼저 기존 PC를 수령해두세요.' },
    },
  },
  {
    id: 'old_pc_method', title: '기존 PC 반출 방식', question: '기존 PC 반출절차를 어떤 방식으로 수행했나요?',
    type: 'choice',
    choices: [{ val: 'quick', label: '퀵서비스' }, { val: 'visit', label: '직접 방문' }],
  },
  { id: 'old_pc_export_confirm', title: '기존 PC 반출 절차 완료', question: '기존 PC 반출절차가 마무리되어 수령했나요?', type: 'yes_no' },
  { id: 'itsm', title: 'ITSM 신청', question: 'ITSM을 통해 기존 PC 정보를 신규 PC 정보로 신청했나요?', type: 'yes_no' },
];

const FONT = "'Inter', -apple-system, sans-serif";

const LandingCard = ({ onStart }) => (
  <div style={{ maxWidth: 520, margin: '0 auto', fontFamily: FONT }}>
    <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div style={{ padding: '16px 22px', background: 'rgba(74,125,181,0.07)', borderBottom: '1px solid rgba(74,125,181,0.2)' }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: '#2A5888' }}>💻 노트북 교체 절차</div>
        <div style={{ fontSize: 11, color: '#7A7470', marginTop: 3 }}>체계적인 노트북 교체를 위한 11단계 체크리스트</div>
      </div>
      <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {['인원 선택', '신규 PC 수령 및 보관', '바로결재 초안 작성', '신규 PC 입고 및 전달', '기존 PC SRMS 반출처리', '기존 PC 수령 및 반출', 'ITSM 신청'].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#3D3935' }}>
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                background: '#F2EEE9', border: '1px solid #DDD8D0', color: '#7A7470',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 700, flexShrink: 0,
              }}>
                {i + 1}
              </div>
              {item}
            </div>
          ))}
        </div>
        <button onClick={onStart} className="btn-primary" style={{ padding: '10px', fontWeight: 700, fontSize: 13, width: '100%' }}>
          노트북 교체 시작하기 →
        </button>
      </div>
    </div>
  </div>
);

const LaptopReplaceFlow = ({ initialPerson }) => {
  const [started, setStarted] = useState(!!initialPerson);
  if (!started) return <LandingCard onStart={() => setStarted(true)} />;
  return <CardFlow title="노트북 교체 절차" icon="💻" steps={STEPS} initialPerson={initialPerson} />;
};

export default LaptopReplaceFlow;
