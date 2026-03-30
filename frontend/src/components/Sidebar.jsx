import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const MENU_ITEMS = [
  { path: '/', label: '대시보드', icon: '📊', exact: true },
  { path: '/process', label: '업무 프로세스 관리', icon: '📋' },
  { path: '/personnel', label: '인원 관리', icon: '👥' },
  { path: '/environment', label: '개발환경 관리', icon: '🖥️' },
  { path: '/ai-triage', label: 'AI 의사결정 프레임', icon: '🤖' },
];

const Sidebar = () => {
  const location = useLocation();

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  return (
    <nav className="portal-sidebar">
      {/* Logo/Header */}
      <div style={{
        background: '#1F4E78',
        padding: '20px 16px',
        minHeight: 60,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}>
        <div style={{ color: 'white', fontWeight: 800, fontSize: 15, lineHeight: 1.3 }}>
          ICT PM 업무포탈
        </div>
        <div style={{ color: '#90CAF9', fontSize: 11, marginTop: 2 }}>
          Project Management Portal
        </div>
      </div>

      {/* Menu */}
      <div style={{ padding: '12px 0', flex: 1 }}>
        <div style={{ padding: '4px 12px 8px', fontSize: 11, color: '#999', fontWeight: 600, letterSpacing: 0.5 }}>
          MAIN MENU
        </div>
        {MENU_ITEMS.map((item) => {
          const active = isActive(item);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              style={{ textDecoration: 'none' }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 16px',
                margin: '2px 8px',
                borderRadius: 8,
                cursor: 'pointer',
                background: active ? '#1F4E78' : 'transparent',
                color: active ? 'white' : '#444',
                fontWeight: active ? 700 : 500,
                fontSize: 13,
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = '#f0f4ff'; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            </NavLink>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #f0f0f0', fontSize: 11, color: '#aaa' }}>
        ICT PM Portal v1.0
      </div>
    </nav>
  );
};

export default Sidebar;
