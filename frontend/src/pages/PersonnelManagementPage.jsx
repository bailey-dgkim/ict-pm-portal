import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PersonnelList from '../components/PersonnelManagement/PersonnelList';
import PersonAddFlow from '../components/PersonnelManagement/PersonAddFlow';
import OffboardingFlow from '../components/PersonnelManagement/OffboardingFlow';
import LaptopReplaceFlow from '../components/PersonnelManagement/LaptopReplaceFlow';

const FONT = "'Inter', -apple-system, sans-serif";

const TABS = [
  { id: 'list',   label: '인원 현황' },
  { id: 'add',    label: '신규 투입' },
  { id: 'exit',   label: '퇴소 절차' },
  { id: 'laptop', label: '노트북 교체' },
];

const PersonnelManagementPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'list';
  const [exitPerson, setExitPerson] = useState(null);

  const handleExitClick = (person) => {
    setExitPerson(person);
    setSearchParams({ tab: 'exit' });
  };

  const handleTabChange = (tabId) => {
    if (tabId !== 'exit') setExitPerson(null);
    setSearchParams({ tab: tabId });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, fontFamily: FONT }}>
      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #DDD8D0' }}>
        {TABS.map(tab => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              style={{
                padding: '10px 18px',
                border: 'none', background: 'none',
                cursor: 'pointer', fontSize: 13,
                fontWeight: active ? 700 : 400,
                color: active ? '#111009' : '#7A7470',
                borderBottom: active ? '2px solid #D4613E' : '2px solid transparent',
                marginBottom: -1, fontFamily: FONT,
                transition: 'color 150ms',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'list'   && <PersonnelList onExitClick={handleExitClick} />}
      {activeTab === 'add'    && <PersonAddFlow />}
      {activeTab === 'exit'   && <OffboardingFlow key={exitPerson?.id || 'no-person'} initialPerson={exitPerson} />}
      {activeTab === 'laptop' && <LaptopReplaceFlow />}
    </div>
  );
};

export default PersonnelManagementPage;
