import React, { useState } from 'react';
import PersonnelList from '../components/PersonnelManagement/PersonnelList';
import PersonAddFlow from '../components/PersonnelManagement/PersonAddFlow';

const TABS = [
  { id: 'list', label: '인원 현황', icon: '👥' },
  { id: 'add', label: '신규 투입', icon: '➕' },
  { id: 'exit', label: '퇴소 절차', icon: '🚪' },
  { id: 'replace', label: 'Z 사번 교체', icon: '🔄' },
];

const PersonnelManagementPage = () => {
  const [activeTab, setActiveTab] = useState('list');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '2px solid #e8eaf0' }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: activeTab === tab.id ? 700 : 500,
              color: activeTab === tab.id ? '#1F4E78' : '#888',
              borderBottom: activeTab === tab.id ? '2px solid #1F4E78' : '2px solid transparent',
              marginBottom: -2,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'list' && <PersonnelList />}
      {activeTab === 'add' && <PersonAddFlow />}
      {activeTab === 'exit' && (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🚪</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#555', marginBottom: 8 }}>퇴소 절차</div>
          <div style={{ fontSize: 14, color: '#aaa' }}>퇴소 처리 기능은 준비 중입니다.</div>
        </div>
      )}
      {activeTab === 'replace' && (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔄</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#555', marginBottom: 8 }}>Z 사번 교체</div>
          <div style={{ fontSize: 14, color: '#aaa' }}>Z 사번 교체 기능은 준비 중입니다.</div>
        </div>
      )}
    </div>
  );
};

export default PersonnelManagementPage;
