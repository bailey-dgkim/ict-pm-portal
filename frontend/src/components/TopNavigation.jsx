import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
  { path: '/',                 label: 'Home',        exact: true },
  { path: '/process',          label: '업무 프로세스' },
  { path: '/personnel',        label: '인원 관리' },
  { path: '/activity-expense', label: '활동비 관리' },
  { path: '/environment',      label: '개발환경 관리' },
  { path: '/ai-triage',        label: 'AI 의사결정' },
];

const TopNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      height: 52,
      background: 'rgba(250,248,245,0.95)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid #DDD8D0',
      zIndex: 100,
      display: 'flex', alignItems: 'stretch',
      padding: '0 28px',
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>

      {/* Nav items — left */}
      <nav style={{ display: 'flex', alignItems: 'stretch', flex: 1 }}>
        {NAV_ITEMS.map(item => {
          const active = isActive(item);
          return <NavItem key={item.path} label={item.label} active={active} onClick={() => navigate(item.path)} />;
        })}
      </nav>

      {/* Brand — right, acts as home link */}
      <BrandLink onClick={() => navigate('/')} />
    </header>
  );
};

const NavItem = ({ label, active, onClick }) => {
  const [hov, setHov] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: 'relative',
        height: '100%',
        padding: '0 14px',
        background: 'transparent',
        border: 'none',
        borderBottom: `2px solid ${active ? '#D4613E' : 'transparent'}`,
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: active ? 600 : 400,
        color: active ? '#1A1716' : hov ? '#6B6560' : '#9B938C',
        fontFamily: "'Inter', -apple-system, sans-serif",
        letterSpacing: -0.1,
        transition: 'color 0.15s, border-color 0.2s',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
      {active && (
        <span style={{
          position: 'absolute', bottom: 0, left: '50%',
          transform: 'translateX(-50%)',
          width: 4, height: 4, borderRadius: '50%',
          background: '#D4613E',
          display: 'block',
        }} />
      )}
    </button>
  );
};

const BrandLink = ({ onClick }) => {
  const [hov, setHov] = React.useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center',
        paddingLeft: 24,
        marginLeft: 8,
        borderLeft: '1px solid #DDD8D0',
        cursor: 'pointer',
        userSelect: 'none',
        gap: 0,
        transition: 'opacity 0.15s',
        opacity: hov ? 0.7 : 1,
      }}
    >
      <span style={{
        fontSize: 13, fontWeight: 700,
        color: '#1A1716',
        letterSpacing: -0.4,
      }}>ICT PM</span>
      <span style={{
        fontSize: 13, fontWeight: 400,
        color: '#9B938C',
        letterSpacing: -0.2,
        marginLeft: 4,
      }}>Portal</span>
    </div>
  );
};

export default TopNavigation;
