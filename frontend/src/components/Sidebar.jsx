import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { id: 'dashboard',        path: '/',                  label: 'Home',            exact: true },
  {
    id: 'personnel',        path: '/personnel',          label: '인원 관리',
    children: [
      { id: 'personnel-list',   label: '인원 현황',   tab: 'list' },
      { id: 'personnel-add',    label: '신규 투입',   tab: 'add' },
      { id: 'personnel-exit',   label: '퇴소 절차',   tab: 'exit' },
      { id: 'personnel-laptop', label: '노트북 교체', tab: 'laptop' },
    ],
  },
  { id: 'process',          path: '/process',          label: '업무 프로세스' },
  { id: 'environment',     path: '/environment',     label: '개발환경 관리'  },
  { id: 'ai-triage',       path: '/ai-triage',       label: 'AI 의사결정'   },
  { id: 'activity-expense', path: '/activity-expense', label: '활동비 관리'  },
];

// Simple SVG icons — keeps the look clean like Linear
const Icon = ({ id, size = 14, color = 'currentColor' }) => {
  const icons = {
    home: <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />,
    people: <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>,
    checklist: <><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></>,
    monitor: <><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></>,
    ai: <><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></>,
    expense: <><rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.41 1.41M5.34 17.66l-1.41 1.41M12 2v2M12 20v2M4.93 4.93l1.41 1.41M18.66 18.66l1.41 1.41M2 12h2M20 12h2"/></>,
    help: <><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></>,
    chevron: <polyline points="9 18 15 12 9 6" />,
    dot: <circle cx="12" cy="12" r="4" fill="currentColor" />,
  };
  const iconMap = {
    dashboard: 'home', personnel: 'people', process: 'checklist',
    environment: 'monitor', 'ai-triage': 'ai', 'activity-expense': 'expense',
    settings: 'settings', help: 'help', chevron: 'chevron', dot: 'dot',
  };
  const key = iconMap[id] || 'dot';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {icons[key]}
    </svg>
  );
};

const Sidebar = ({ isOpen, onClose }) => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [hoveredId, setHoveredId] = useState(null);
  const [isMobile, setIsMobile]   = useState(window.innerWidth < 768);

  const [expanded, setExpanded] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('sidebarExpanded') || '{}');
      return { personnel: true, ...stored };
    } catch { return { personnel: true }; }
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
  const isItemActive  = (item) => item.children ? false : item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);
  const isChildActive = (child) => location.pathname === '/personnel' && currentTab === child.tab;
  const hasAnyChildActive = (item) => item.children?.some(isChildActive) ?? false;
  const isExpanded = (id) => {
    if (id === 'personnel' && location.pathname.startsWith('/personnel')) return true;
    return expanded[id] ?? false;
  };

  const handleItemClick = (item) => {
    if (item.children) { toggleExpand(item.id); }
    else { navigate(item.path); if (isMobile) onClose(); }
  };
  const handleChildClick = (child) => {
    navigate(`/personnel?tab=${child.tab}`);
    if (isMobile) onClose();
  };

  const S = {
    nav: {
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: 'rgba(255,255,255,0.65)',
    },
    topLogo: {
      padding: '14px 14px 10px',
      flexShrink: 0,
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    },
    logoInner: {
      display: 'flex', alignItems: 'center', gap: 9,
    },
    logoMark: {
      width: 26, height: 26, borderRadius: 7,
      background: 'linear-gradient(135deg, #5E6AD2 0%, #8B8FE8 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 13, fontWeight: 800, color: '#fff', flexShrink: 0,
      letterSpacing: -0.5,
    },
    logoText: {
      fontSize: 13, fontWeight: 600, color: '#fff',
      letterSpacing: -0.3,
    },
    logoSub: {
      fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 1,
      letterSpacing: 0.3,
    },
    sectionLabel: {
      padding: '16px 14px 4px',
      fontSize: 10, fontWeight: 600,
      color: 'rgba(255,255,255,0.3)',
      textTransform: 'uppercase', letterSpacing: 0.8,
    },
    item: (active, hovered) => ({
      height: 32, padding: '0 10px',
      display: 'flex', alignItems: 'center', gap: 8,
      cursor: 'pointer', margin: '1px 6px', borderRadius: 6,
      background: active ? 'rgba(255,255,255,0.1)' : hovered ? 'rgba(255,255,255,0.055)' : 'transparent',
      transition: 'background 120ms ease-out',
    }),
    itemText: (active) => ({
      flex: 1, fontSize: 13, letterSpacing: -0.1,
      color: active ? '#fff' : 'rgba(255,255,255,0.65)',
      fontWeight: active ? 500 : 400,
    }),
    chevron: (exp) => ({
      display: 'flex', transition: 'transform 200ms',
      transform: exp ? 'rotate(90deg)' : 'rotate(0deg)',
      color: 'rgba(255,255,255,0.3)',
    }),
    child: (active, hovered) => ({
      height: 28, padding: '0 10px 0 32px',
      display: 'flex', alignItems: 'center',
      cursor: 'pointer', margin: '1px 6px', borderRadius: 6,
      background: active ? 'rgba(255,255,255,0.1)' : hovered ? 'rgba(255,255,255,0.055)' : 'transparent',
      transition: 'background 120ms ease-out',
    }),
    childText: (active) => ({
      fontSize: 12, letterSpacing: -0.1,
      color: active ? '#fff' : 'rgba(255,255,255,0.5)',
      fontWeight: active ? 500 : 400,
    }),
    bottomSection: {
      borderTop: '1px solid rgba(255,255,255,0.06)',
      padding: '6px 0 8px',
      flexShrink: 0,
    },
    version: {
      padding: '6px 20px', fontSize: 10, color: 'rgba(255,255,255,0.2)',
    },
  };

  return (
    <>
      {isMobile && isOpen && (
        <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 99 }} />
      )}
      <nav
        className="portal-sidebar"
        style={{ ...(isMobile ? { transform: isOpen ? 'translateX(0)' : 'translateX(-100%)' } : {}), ...S.nav }}
        aria-label="메인 네비게이션"
      >
        {/* Logo */}
        <div style={S.topLogo}>
          <div style={S.logoInner}>
            <div style={S.logoMark}>P</div>
            <div>
              <div style={S.logoText}>ICT PM Portal</div>
              <div style={S.logoSub}>Hyundai Motor &amp; Kia</div>
            </div>
          </div>
        </div>

        {/* Main nav */}
        <div style={{ flex: 1, padding: '4px 0', overflowY: 'auto' }}>
          <div style={S.sectionLabel}>메뉴</div>
          {NAV_ITEMS.map(item => {
            const active      = isItemActive(item);
            const childActive = hasAnyChildActive(item);
            const highlight   = active || childActive;
            const hovered     = hoveredId === item.id;
            const exp         = isExpanded(item.id);

            return (
              <div key={item.id}>
                <div
                  role="button"
                  onClick={() => handleItemClick(item)}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={S.item(highlight, hovered)}
                >
                  <span style={{ display: 'flex', color: highlight ? '#fff' : 'rgba(255,255,255,0.4)', flexShrink: 0 }}>
                    <Icon id={item.id} size={14} />
                  </span>
                  <span style={S.itemText(highlight)}>{item.label}</span>
                  {item.children && (
                    <span style={S.chevron(exp)}>
                      <Icon id="chevron" size={12} />
                    </span>
                  )}
                </div>

                {item.children && exp && (
                  <div>
                    {item.children.map(child => {
                      const cActive  = isChildActive(child);
                      const cHovered = hoveredId === child.id;
                      return (
                        <div
                          key={child.id}
                          role="button"
                          onClick={() => handleChildClick(child)}
                          onMouseEnter={() => setHoveredId(child.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          style={S.child(cActive, cHovered)}
                        >
                          <span style={S.childText(cActive)}>{child.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom */}
        <div style={S.bottomSection}>
          {[
            { id: 'settings', label: '설정' },
            { id: 'help',     label: '도움말' },
          ].map(item => {
            const hovered = hoveredId === item.id;
            return (
              <div
                key={item.id}
                role="button"
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={S.item(false, hovered)}
              >
                <span style={{ display: 'flex', color: 'rgba(255,255,255,0.3)', flexShrink: 0 }}>
                  <Icon id={item.id} size={14} />
                </span>
                <span style={S.itemText(false)}>{item.label}</span>
              </div>
            );
          })}
          <div style={S.version}>v1.0.0</div>
        </div>
      </nav>
    </>
  );
};

export default Sidebar;
