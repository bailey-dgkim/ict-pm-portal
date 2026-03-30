import React, { createContext, useContext, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopNavigation from './components/TopNavigation';
import DashboardPage from './pages/DashboardPage';
import ProcessManagementPage from './pages/ProcessManagementPage';
import PersonnelManagementPage from './pages/PersonnelManagementPage';
import EnvironmentManagementPage from './pages/EnvironmentManagementPage';
import AiTriagePage from './pages/AiTriagePage';
import AiTriageWizardPage from './pages/AiTriageWizardPage';
import AiTriageResultPage from './pages/AiTriageResultPage';

export const PortalContext = createContext(null);

const PAGE_TITLES = {
  '/': '대시보드',
  '/process': '업무 프로세스 관리',
  '/personnel': '인원 관리',
  '/environment': '개발환경 관리',
  '/ai-triage': 'AI 프로젝트 의사결정 프레임',
};

const PortalLayout = () => {
  const location = useLocation();
  const title = Object.entries(PAGE_TITLES)
    .filter(([path]) => location.pathname.startsWith(path))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[1] || '대시보드';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <TopNavigation title={title} />
        <main className="portal-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/process" element={<ProcessManagementPage />} />
            <Route path="/process/:projectId" element={<ProcessManagementPage />} />
            <Route path="/personnel" element={<PersonnelManagementPage />} />
            <Route path="/environment" element={<EnvironmentManagementPage />} />
            <Route path="/ai-triage" element={<AiTriagePage />} />
            <Route path="/ai-triage/new" element={<AiTriageWizardPage />} />
            <Route path="/ai-triage/:id/edit" element={<AiTriageWizardPage />} />
            <Route path="/ai-triage/:id" element={<AiTriageResultPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const [notifications, setNotifications] = useState([]);

  return (
    <PortalContext.Provider value={{ notifications, setNotifications }}>
      <BrowserRouter>
        <PortalLayout />
      </BrowserRouter>
    </PortalContext.Provider>
  );
};

export default App;
