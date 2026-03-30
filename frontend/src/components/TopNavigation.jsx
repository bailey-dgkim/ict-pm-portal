import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

const PAGE_TITLES = {
  '/':           '대시보드',
  '/process':    '업무 프로세스 관리',
  '/personnel':  '인원 관리',
  '/environment':'개발환경 관리',
  '/ai-triage':  'AI 의사결정 프레임',
};

const IconBtn = ({ icon, title, onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 32, height: 32, borderRadius: 6,
        border: 'none',
        background: hovered ? '#F6F8FA' : 'transparent',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 15, color: '#57606A',
        transition: 'background 150ms ease-out',
        fontFamily: FONT,
      }}
    >
      {icon}
    </button>
  );
};

const TopNavigation = ({ onMenuToggle }) => {
  const location = useLocation();
  const pageTitle = Object.entries(PAGE_TITLES)
    .filter(([p]) => location.pathname.startsWith(p))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1] || '대시보드';

  return (
    <header className="portal-topnav" style={{ fontFamily: FONT }}>
      {/* Mobile hamburger */}
      <button
        className="sidebar-toggle"
        onClick={onMenuToggle}
        aria-label="메뉴 열기"
        style={{
          width: 32, height: 32, border: 'none', background: 'transparent',
          cursor: 'pointer', fontSize: 16, color: '#57606A',
          display: 'none', alignItems: 'center', justifyContent: 'center',
          marginRight: 8, flexShrink: 0,
        }}
      >
        ☰
      </button>

      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <div style={{
          width: 24, height: 24, borderRadius: 6,
          background: '#0969DA',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13,
        }}>
          🏢
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#24292F' }}>
          ICT PM PORTAL
        </span>
      </div>

      {/* Divider + current page */}
      <div style={{
        width: 1, height: 16, background: '#E8E8E8', margin: '0 12px', flexShrink: 0,
      }} />
      <span style={{ fontSize: 13, color: '#57606A', fontWeight: 400 }}>
        {pageTitle}
      </span>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconBtn icon="🔍" title="검색" />
        <IconBtn icon="🔔" title="알림" />
        <div style={{ width: 1, height: 20, background: '#E8E8E8', margin: '0 6px' }} />
        {/* Profile avatar */}
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: '#0969DA',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 11, fontWeight: 700, color: 'white',
          cursor: 'pointer', flexShrink: 0,
          userSelect: 'none',
        }}>
          PM
        </div>
      </div>
    </header>
  );
};

export default TopNavigation;
