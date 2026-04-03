import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const FONT = "'Inter', -apple-system, sans-serif";

const CARDS = [
  {
    q: '우리 회사 개발 프로젝트는 어떤 흐름으로 흘러가는지 궁금해요',
    label: '업무 프로세스',
    path: '/process',
    accent: '#D4613E',
    accentSubtle: 'rgba(212,97,62,0.08)',
    accentBorder: 'rgba(212,97,62,0.25)',
  },
  {
    q: '인원 등록, 사번 발급, 노트북까지.. 행정절차가 너무 헛갈려요',
    label: '인원 관리',
    path: '/personnel',
    accent: '#4A7DB5',
    accentSubtle: 'rgba(74,125,181,0.08)',
    accentBorder: 'rgba(74,125,181,0.25)',
  },
  {
    q: '프로세스는 아는데 빼먹은게 없는지 불안해요',
    label: '업무 프로세스',
    path: '/process',
    accent: '#3D8B6E',
    accentSubtle: 'rgba(61,139,110,0.08)',
    accentBorder: 'rgba(61,139,110,0.25)',
  },
  {
    q: 'PM 활동비 이메일 보내는 것조차 귀찮아요',
    label: '활동비 관리',
    path: '/activity-expense',
    accent: '#7B5EA7',
    accentSubtle: 'rgba(123,94,167,0.08)',
    accentBorder: 'rgba(123,94,167,0.25)',
  },
];

const ProblemCard = ({ q, label, path, accent, accentSubtle, accentBorder }) => {
  const navigate = useNavigate();
  const [hov, setHov] = useState(false);

  return (
    <div
      onClick={() => navigate(path)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: 'relative',
        background: hov ? accentSubtle : '#F2EEE9',
        border: `1px solid ${hov ? accentBorder : '#DDD8D0'}`,
        borderRadius: 14,
        padding: '28px 28px 24px',
        cursor: 'pointer',
        transition: 'all 200ms cubic-bezier(0.4,0,0.2,1)',
        transform: hov ? 'translateY(-3px)' : 'none',
        boxShadow: hov
          ? `0 12px 32px rgba(0,0,0,0.08), 0 0 0 1px ${accentBorder}`
          : '0 1px 3px rgba(0,0,0,0.06)',
        minHeight: 190,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Top accent bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        height: 3, borderRadius: '14px 14px 0 0',
        background: accent,
        opacity: hov ? 1 : 0,
        transition: 'opacity 200ms',
      }} />

      {/* Arrow */}
      <div style={{
        fontSize: 20, marginBottom: 18,
        color: hov ? accent : '#C8C2BA',
        transition: 'color 200ms, transform 200ms',
        transform: hov ? 'translateX(4px)' : 'none',
        lineHeight: 1,
      }}>→</div>

      {/* Question */}
      <div style={{
        fontSize: 15, fontWeight: 500,
        color: '#1A1716', lineHeight: 1.65,
        letterSpacing: -0.2, flex: 1, marginBottom: 22,
      }}>
        {q}
      </div>

      {/* Label */}
      <div style={{
        fontSize: 12, fontWeight: 600,
        color: hov ? accent : '#9B938C',
        letterSpacing: 0.2,
        transition: 'color 200ms',
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        {label}
        <span style={{ fontSize: 16, lineHeight: 1 }}>›</span>
      </div>
    </div>
  );
};

const DashboardPage = () => (
  <div style={{ fontFamily: FONT, maxWidth: 860, margin: '0 auto' }}>

    {/* Header */}
    <div style={{ marginBottom: 52, paddingTop: 4 }}>
      <div style={{
        fontSize: 11, fontWeight: 600,
        color: '#D4613E',
        letterSpacing: 3, textTransform: 'uppercase', marginBottom: 16,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{
          display: 'inline-block', width: 18, height: 1,
          background: '#D4613E', opacity: 0.5,
        }} />
        Hyundai Motor &amp; Kia · ICT PM Portal
      </div>
      <div style={{
        fontSize: 36, fontWeight: 700,
        color: '#1A1716',
        letterSpacing: -1.0, lineHeight: 1.2, marginBottom: 14,
      }}>
        어떤 게 고민이신가요?
      </div>
      <div style={{ fontSize: 15, color: '#6B6560', lineHeight: 1.7, maxWidth: 440 }}>
        해결하고 싶은 문제를 선택하면 바로 이동합니다.
      </div>
    </div>

    {/* 2×2 Cards */}
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      {CARDS.map((c, i) => <ProblemCard key={i} {...c} />)}
    </div>

    {/* Divider hint */}
    <div style={{
      marginTop: 52,
      paddingTop: 24,
      borderTop: '1px solid #DDD8D0',
      fontSize: 12, color: '#9B938C',
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      <span>상단 메뉴에서 직접 이동할 수도 있습니다.</span>
    </div>
  </div>
);

export default DashboardPage;
