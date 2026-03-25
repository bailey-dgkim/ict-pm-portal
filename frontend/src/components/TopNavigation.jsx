import React from 'react';
import { useLocation, Link } from 'react-router-dom';

const BREADCRUMBS = {
  '/': [{ label: '대시보드' }],
  '/process': [{ label: '대시보드', path: '/' }, { label: '업무 프로세스 관리' }],
  '/personnel': [{ label: '대시보드', path: '/' }, { label: '인원 관리' }],
  '/environment': [{ label: '대시보드', path: '/' }, { label: '개발환경 관리' }],
};

const TopNavigation = ({ title }) => {
  const location = useLocation();
  const basePath = '/' + location.pathname.split('/').filter(Boolean)[0] || '/';
  const crumbs = BREADCRUMBS[basePath] || BREADCRUMBS['/'];

  return (
    <header className="portal-topnav">
      {/* Left: Title + Breadcrumb */}
      <div style={{ flex: 1 }}>
        <div style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>{title}</div>
        <div style={{ display: 'flex', gap: 6, fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
          {crumbs.map((crumb, i) => (
            <React.Fragment key={i}>
              {i > 0 && <span>/</span>}
              {crumb.path ? (
                <Link to={crumb.path} style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none' }}>
                  {crumb.label}
                </Link>
              ) : (
                <span style={{ color: 'white' }}>{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Right: User info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
          🔔 알림
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(255,255,255,0.15)',
          padding: '6px 12px',
          borderRadius: 20,
          cursor: 'pointer',
        }}>
          <div style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
          }}>👤</div>
          <span style={{ color: 'white', fontSize: 12, fontWeight: 600 }}>PM</span>
        </div>
      </div>
    </header>
  );
};

export default TopNavigation;
