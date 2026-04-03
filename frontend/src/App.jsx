import React, { createContext, useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import TopNavigation from './components/TopNavigation';
import DashboardPage from './pages/DashboardPage';
import ProcessManagementPage from './pages/ProcessManagementPage';
import PersonnelManagementPage from './pages/PersonnelManagementPage';
import EnvironmentManagementPage from './pages/EnvironmentManagementPage';
import AiTriagePage from './pages/AiTriagePage';
import AiTriageWizardPage from './pages/AiTriageWizardPage';
import AiTriageResultPage from './pages/AiTriageResultPage';
import ActivityExpensePage from './pages/ActivityExpensePage';

export const PortalContext = createContext(null);

const EmailAlert = ({ email, onConfirm, onReject }) => (
  <div style={{
    position: 'fixed', top: 68, right: 20, zIndex: 99999,
    background: '#F2EEE9',
    border: '1px solid #DDD8D0',
    borderRadius: 12, padding: '16px 20px', maxWidth: 360,
    boxShadow: '0 8px 32px rgba(26,23,22,0.12)',
    fontFamily: "'Inter', -apple-system, sans-serif",
  }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: '#D4613E', marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
      이메일 감지
    </div>
    <div style={{ fontSize: 13, color: '#1A1716', marginBottom: 4, lineHeight: 1.5 }}>
      <strong>{email.sender_name || email.sender_email}</strong>에서
      협력사 인원정보 이메일이 감지되었습니다.
    </div>
    <div style={{
      fontSize: 11, color: '#6B6560', marginBottom: 12,
      background: '#F2EEE9', borderRadius: 6, padding: '6px 10px',
      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      border: '1px solid #DDD8D0',
    }}>
      {email.subject || '(제목 없음)'}
    </div>
    <div style={{ fontSize: 12, color: '#9B938C', marginBottom: 14 }}>
      로컬에 저장하고 M1 절차를 시작할까요?
    </div>
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
      <button
        onClick={() => onReject(email.id)}
        style={{
          padding: '6px 14px', fontSize: 12, border: '1px solid #DDD8D0',
          borderRadius: 6, background: '#F2EEE9', cursor: 'pointer', color: '#6B6560',
          fontFamily: 'inherit',
        }}
      >취소</button>
      <button
        onClick={() => onConfirm(email.id)}
        style={{
          padding: '6px 14px', fontSize: 12, fontWeight: 700, border: 'none',
          borderRadius: 6, background: '#D4613E', color: '#FFFFFF', cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      >저장</button>
    </div>
  </div>
);

const PortalLayout = () => {
  const [pendingAlert, setPendingAlert] = useState(null);
  const shownIdsRef = useRef(new Set());

  useEffect(() => {
    const dismissed = JSON.parse(localStorage.getItem('dismissedEmailIds') || '[]');
    dismissed.forEach(id => shownIdsRef.current.add(id));
    const poll = async () => {
      try {
        const res = await axios.get('/api/m1/pending-emails');
        const emails = res.data.emails || [];
        const newEmail = emails.find(e => !shownIdsRef.current.has(e.id));
        if (newEmail) {
          shownIdsRef.current.add(newEmail.id);
          const saved = JSON.parse(localStorage.getItem('dismissedEmailIds') || '[]');
          const updated = [...new Set([...saved, newEmail.id])].slice(-50);
          localStorage.setItem('dismissedEmailIds', JSON.stringify(updated));
          setPendingAlert(newEmail);
        }
      } catch {}
    };
    poll();
    const timer = setInterval(poll, 30_000);
    return () => clearInterval(timer);
  }, []);

  const handleConfirm = useCallback(async (emailId) => {
    try {
      await axios.post(`/api/m1/confirm-email/${emailId}`);
      setPendingAlert(null);
      window.location.href = '/personnel?tab=add';
    } catch (e) {
      alert('저장 실패: ' + (e.response?.data?.detail || e.message));
    }
  }, []);

  const handleReject = useCallback(async (emailId) => {
    try { await axios.delete(`/api/m1/pending-emails/${emailId}`); } catch {}
    setPendingAlert(null);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#FAF8F5' }}>
      {pendingAlert && (
        <EmailAlert email={pendingAlert} onConfirm={handleConfirm} onReject={handleReject} />
      )}
      <TopNavigation />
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
          <Route path="/activity-expense"    element={<ActivityExpensePage />} />
        </Routes>
      </main>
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
