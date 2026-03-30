import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PersonnelList from '../components/PersonnelManagement/PersonnelList';
import PersonAddFlow from '../components/PersonnelManagement/PersonAddFlow';
import OffboardingFlow from '../components/PersonnelManagement/OffboardingFlow';
import LaptopReplaceFlow from '../components/PersonnelManagement/LaptopReplaceFlow';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

const TABS = [
  { id: 'list',   label: '인원 현황',   icon: '👥' },
  { id: 'add',    label: '신규 투입',   icon: '➕' },
  { id: 'exit',   label: '퇴소 절차',   icon: '🚪' },
  { id: 'laptop', label: '노트북 교체', icon: '💻' },
];

const PersonnelManagementPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'list';
  const [exitPerson, setExitPerson] = useState(null);

  // Called when user clicks 퇴소 button in the list row
  const handleExitClick = (person) => {
    setExitPerson(person);
    setSearchParams({ tab: 'exit' });
  };

  const handleTabChange = (tabId) => {
    if (tabId !== 'exit') setExitPerson(null);
    setSearchParams({ tab: tabId });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: FONT }}>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #E8E8E8' }}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              style={{
                padding: '10px 18px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#0969DA' : '#57606A',
                borderBottom: isActive ? '2px solid #0969DA' : '2px solid transparent',
                marginBottom: -1,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontFamily: FONT,
                transition: 'color 150ms ease-out',
              }}
            >
              {tab.icon} {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'list' && (
        <PersonnelList onExitClick={handleExitClick} />
      )}
      {activeTab === 'add' && (
        <PersonAddFlow />
      )}
      {activeTab === 'exit' && (
        <OffboardingFlow
          key={exitPerson?.id || 'no-person'}
          initialPerson={exitPerson}
        />
      )}
      {activeTab === 'laptop' && (
        <LaptopReplaceFlow />
      )}
    </div>
  );
};

export default PersonnelManagementPage;
