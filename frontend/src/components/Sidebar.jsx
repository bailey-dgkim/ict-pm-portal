import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

const NAV_ITEMS = [
  { id: 'dashboard', path: '/', label: '대시보드', icon: '🏠', exact: true },
  {
    id: 'personnel', path: '/personnel', label: '인원 관리', icon: '👥',
    children: [
      { id: 'personnel-list',   label: '인원 현황', tab: 'list' },
      { id: 'personnel-add',    label: '신규 투입', tab: 'add' },
      { id: 'personnel-exit',   label: '퇴소 절차', tab: 'exit' },
      { id: 'personnel-laptop', label: '노트북 교체', tab: 'laptop' },
    ],
  },
  { id: 'process',          path: '/process',          label: '업무 프로세스', icon: '📋' },
  { id: 'environment',     path: '/environment',     label: '개발환경 관리',  icon: '🖥️' },
  { id: 'ai-triage',       path: '/ai-triage',       label: 'AI 의사결정',   icon: '🤖' },
  { id: 'activity-expense', path: '/activity-expense', label: '활동비 관리',  icon: '💳' },
];

const BOTTOM_ITEMS = [
  { id: 'settings', label: '설정',    icon: '⚙️' },
  { id: 'help',     label: '도움말', icon: '❓' },
];

const Sidebar = ({ isOpen, onClose }) => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [hoveredId, setHoveredId] = useState(null);
  const [isMobile, setIsMobile]   = useState(window.innerWidth < 768);

  const [expanded, setExpanded] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('sidebarExpanded') || '{}');
      return { personnel: true, ...stored };
    } catch {
      return { personnel: true };
    }
  });

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  const toggleExpand = (id) => {
    const next = { ...expanded, [id]: !expanded[id] };
    setExpanded(next);
    localStorage.setItem('sidebarExpanded', JSON.stringify(next));
  };

  const currentTab = new URLSearchParams(location.search).get('tab') || 'list';

  const isItemActive = (item) => {
    if (item.children) return false;
    if (item.exact)    return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  const isChildActive = (child) =>
    location.pathname === '/personnel' && currentTab === child.tab;

  const hasAnyChildActive = (item) =>
    item.children?.some(isChildActive) ?? false;

  const isExpanded = (id) => {
    if (id === 'personnel' && location.pathname.startsWith('/personnel')) return true;
    return expanded[id] ?? false;
  };

  const handleItemClick = (item) => {
    if (item.children) {
      toggleExpand(item.id);
    } else {
      navigate(item.path);
      if (isMobile) onClose();
    }
  };

  const handleChildClick = (child) => {
    navigate(`/personnel?tab=${child.tab}`);
    if (isMobile) onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: 99,
          }}
        />
      )}

      <nav
        className="portal-sidebar"
        style={{
          ...(isMobile ? { transform: isOpen ? 'translateX(0)' : 'translateX(-100%)' } : {}),
          fontFamily: FONT,
        }}
        aria-label="메인 네비게이션"
      >
        {/* ── Top: Project info ── */}
        <div style={{
          padding: '16px',
          background: '#F6F8FA',
          borderBottom: '1px solid #E8E8E8',
          flexShrink: 0,
        }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#24292F', letterSpacing: -0.2 }}>
            ICT PM PORTAL
          </div>
          <div style={{ fontSize: 11, color: '#6E7681', marginTop: 2 }}>
            Project Management
          </div>
        </div>

        {/* ── Main nav ── */}
        <div style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
          <div style={{
            padding: '14px 16px 6px',
            fontSize: 11, fontWeight: 600, color: '#6E7681',
            textTransform: 'uppercase', letterSpacing: 0.5,
          }}>
            메인 메뉴
          </div>

          {NAV_ITEMS.map(item => {
            const active       = isItemActive(item);
            const childActive  = hasAnyChildActive(item);
            const highlight    = active || childActive;
            const hovered      = hoveredId === item.id;
            const exp          = isExpanded(item.id);

            return (
              <div key={item.id}>
                {/* Parent item */}
                <div
                  role="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleItemClick(item)}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{
                    height: 36,
                    padding: '0 16px',
                    display: 'flex', alignItems: 'center', gap: 8,
                    cursor: 'pointer',
                    background: highlight ? '#DBEAFE' : hovered ? '#F6F8FA' : 'transparent',
                    borderLeft: `3px solid ${highlight ? '#0969DA' : 'transparent'}`,
                    transition: 'background 150ms ease-out, border-color 150ms ease-out',
                  }}
                >
                  <span style={{
                    fontSize: 14, width: 18, textAlign: 'center', flexShrink: 0,
                    color: highlight ? '#0969DA' : hovered ? '#24292F' : '#6E7681',
                    transition: 'color 150ms ease-out',
                  }}>
                    {item.icon}
                  </span>
                  <span style={{
                    flex: 1, fontSize: 13,
                    color: highlight ? '#0969DA' : '#24292F',
                    fontWeight: highlight ? 500 : 400,
                    transition: 'color 150ms ease-out',
                  }}>
                    {item.label}
                  </span>
                  {item.children && (
                    <span style={{
                      fontSize: 9, color: '#6E7681',
                      display: 'inline-block',
                      transform: exp ? 'rotate(90deg)' : 'rotate(0deg)',
                      transition: 'transform 200ms ease-out',
                    }}>
                      ▶
                    </span>
                  )}
                </div>

                {/* Sub-items */}
                {item.children && exp && (
                  <div>
                    {item.children.map(child => {
                      const cActive  = isChildActive(child);
                      const cHovered = hoveredId === child.id;
                      return (
                        <div
                          key={child.id}
                          role="button"
                          aria-current={cActive ? 'page' : undefined}
                          onClick={() => handleChildClick(child)}
                          onMouseEnter={() => setHoveredId(child.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          style={{
                            height: 32,
                            padding: '0 16px 0 38px',
                            display: 'flex', alignItems: 'center',
                            cursor: 'pointer',
                            background: cActive ? '#DBEAFE' : cHovered ? '#F6F8FA' : 'transparent',
                            borderLeft: `3px solid ${cActive ? '#0969DA' : 'transparent'}`,
                            transition: 'background 150ms ease-out',
                          }}
                        >
                          <span style={{
                            fontSize: 12,
                            color: cActive ? '#0969DA' : '#57606A',
                            fontWeight: cActive ? 500 : 400,
                          }}>
                            {child.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Bottom section ── */}
        <div style={{ borderTop: '1px solid #E8E8E8', padding: '8px 0 4px' }}>
          <div style={{
            padding: '8px 16px 4px',
            fontSize: 11, fontWeight: 600, color: '#6E7681',
            textTransform: 'uppercase', letterSpacing: 0.5,
          }}>
            기타
          </div>
          {BOTTOM_ITEMS.map(item => {
            const hovered = hoveredId === item.id;
            return (
              <div
                key={item.id}
                role="button"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  height: 36, padding: '0 16px',
                  display: 'flex', alignItems: 'center', gap: 8,
                  cursor: 'pointer',
                  background: hovered ? '#F6F8FA' : 'transparent',
                  borderLeft: '3px solid transparent',
                  transition: 'background 150ms ease-out',
                }}
              >
                <span style={{ fontSize: 14, width: 18, textAlign: 'center', color: '#6E7681' }}>
                  {item.icon}
                </span>
                <span style={{ fontSize: 13, color: '#57606A' }}>{item.label}</span>
              </div>
            );
          })}
          <div style={{ padding: '6px 16px', fontSize: 10, color: '#6E7681' }}>
            v1.0.0
          </div>
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
