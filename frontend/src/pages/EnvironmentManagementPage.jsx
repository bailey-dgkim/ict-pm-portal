import React from 'react';

const EnvironmentManagementPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card">
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#aaa' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🖥️</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#555', marginBottom: 8 }}>개발환경 관리</div>
          <div style={{ fontSize: 14 }}>개발환경 설정 및 관리 기능은 준비 중입니다.</div>
        </div>
      </div>

      {/* Placeholder Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {[
          { icon: '🖥️', title: '서버 목록', desc: '개발/테스트/운영 서버 현황 관리' },
          { icon: '🔧', title: '개발 도구', desc: 'IDE, 빌드 도구, 라이브러리 버전 관리' },
          { icon: '🌐', title: '환경 변수', desc: '환경별 설정값 및 접속 정보 관리' },
          { icon: '📦', title: '배포 이력', desc: 'CI/CD 파이프라인 및 배포 이력' },
        ].map(item => (
          <div key={item.title} className="card" style={{ opacity: 0.6 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{item.title}</div>
            <div style={{ fontSize: 12, color: '#888' }}>{item.desc}</div>
            <div style={{ marginTop: 12 }}>
              <span className="badge badge-gray">준비 중</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EnvironmentManagementPage;
