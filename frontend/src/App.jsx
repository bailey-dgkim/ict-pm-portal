import React, { createContext, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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

const PortalLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <TopNavigation onMenuToggle={() => setSidebarOpen(o => !o)} />
        <main className="portal-content">
          <Routes>
            <Route path="/"                    element={<DashboardPage />} />
            <Route path="/process"             element={<ProcessManagementPage />} />
            <Route path="/process/:projectId"  element={<ProcessManagementPage />} />
            <Route path="/personnel"           element={<PersonnelManagementPage />} />
            <Route path="/environment"         element={<EnvironmentManagementPage />} />
            <Route path="/ai-triage"           element={<AiTriagePage />} />
            <Route path="/ai-triage/new"       element={<AiTriageWizardPage />} />
            <Route path="/ai-triage/:id/edit"  element={<AiTriageWizardPage />} />
            <Route path="/ai-triage/:id"       element={<AiTriageResultPage />} />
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
