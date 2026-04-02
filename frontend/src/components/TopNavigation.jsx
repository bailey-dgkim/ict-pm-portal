import React from 'react';
import { useLocation } from 'react-router-dom';

const PAGE_TITLES = {
  '/':                '홈',
  '/process':         '업무 프로세스',
  '/personnel':       '인원 관리',
  '/environment':     '개발환경 관리',
  '/ai-triage':       'AI 의사결정',
  '/activity-expense':'활동비 관리',
};

const TopNavigation = ({ onMenuToggle }) => {
  const location = useLocation();
  const pageTitle = Object.entries(PAGE_TITLES)
    .filter(([p]) => location.pathname === '/' ? p === '/' : location.pathname.startsWith(p) && p !== '/')
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1] || '홈';

  return (
    <header
      className="portal-topnav"
      style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}
    >
      {/* Mobile hamburger */}
      <button
        className="sidebar-toggle"
        onClick={onMenuToggle}
        aria-label="메뉴 열기"
        style={{
          width: 32, height: 32, border: 'none', background: 'transparent',
          cursor: 'pointer', fontSize: 16, color: '#71717A',
          display: 'none', alignItems: 'center', justifyContent: 'center',
          marginRight: 8, flexShrink: 0,
        }}
      >
        ☰
      </button>

      {/* Page title breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 12, color: '#A1A1AA' }}>ICT PM Portal</span>
        <span style={{ fontSize: 12, color: '#D4D4D8' }}>/</span>
        <span style={{ fontSize: 12, fontWeight: 500, color: '#3F3F46' }}>{pageTitle}</span>
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Right — avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: 'linear-gradient(135deg, #5E6AD2 0%, #8B8FE8 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700, color: 'white',
          cursor: 'pointer', flexShrink: 0, userSelect: 'none',
          letterSpacing: -0.3,
        }}>
          PM
        </div>
      </div>
    </header>
  );
};

export default TopNavigation;
