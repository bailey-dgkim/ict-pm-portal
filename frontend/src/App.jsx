import React, { createContext, useState, useEffect, useRef, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './components/Sidebar';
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

// ── 이메일 감지 알림 배너 ──────────────────────────────────────────────────────
const EmailAlert = ({ email, onConfirm, onReject }) => (
  <div style={{
    position: 'fixed', top: 16, right: 16, zIndex: 99999,
    background: '#fff', border: '2px solid #0969DA',
    borderRadius: 10, padding: '16px 20px', maxWidth: 380,
    boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  }}>
    <div style={{ fontSize: 13, fontWeight: 700, color: '#0969DA', marginBottom: 6 }}>
      📧 인원정보 이메일 감지
    </div>
    <div style={{ fontSize: 12, color: '#24292F', marginBottom: 4 }}>
      <strong>{email.sender_name || email.sender_email}</strong>에서 수신된 이메일에
      협력사 인원정보 관련 내용이 탐지되었습니다.
    </div>
    <div style={{
      fontSize: 11, color: '#57606A', marginBottom: 12,
      background: '#F6F8FA', borderRadius: 6, padding: '6px 10px',
      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    }}>
      {email.subject || '(제목 없음)'}
    </div>
    <div style={{ fontSize: 12, color: '#57606A', marginBottom: 14 }}>
      로컬에 저장하고 M1 절차를 시작할까요?
    </div>
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
      <button
        onClick={() => onReject(email.id)}
        style={{
          padding: '6px 16px', fontSize: 12, border: '1px solid #D0D7DE',
          borderRadius: 6, background: '#fff', cursor: 'pointer', color: '#57606A',
        }}
      >
        취소
      </button>
      <button
        onClick={() => onConfirm(email.id)}
        style={{
          padding: '6px 16px', fontSize: 12, fontWeight: 700, border: 'none',
          borderRadius: 6, background: '#0969DA', color: '#fff', cursor: 'pointer',
        }}
      >
        저장
      </button>
    </div>
  </div>
);

const PortalLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingAlert, setPendingAlert] = useState(null);
  const shownIdsRef = useRef(new Set());

  // 30초마다 pending 이메일 폴링
  useEffect(() => {
    // localStorage에 저장된 dismiss 목록 불러오기
    const dismissed = JSON.parse(localStorage.getItem('dismissedEmailIds') || '[]');
    dismissed.forEach(id => shownIdsRef.current.add(id));

    const poll = async () => {
      try {
        const res = await axios.get('/api/m1/pending-emails');
        const emails = res.data.emails || [];
        const newEmail = emails.find(e => !shownIdsRef.current.has(e.id));
        if (newEmail) {
          shownIdsRef.current.add(newEmail.id);
          // dismiss 목록 localStorage에 저장 (최대 50개 유지)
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
      // 인원관리 탭으로 이동 (window.location 사용)
      window.location.href = '/personnel?tab=add';
    } catch (e) {
      alert('저장 실패: ' + (e.response?.data?.detail || e.message));
    }
  }, []);

  const handleReject = useCallback(async (emailId) => {
    try {
      await axios.delete(`/api/m1/pending-emails/${emailId}`);
    } catch {}
    setPendingAlert(null);
  }, []);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {pendingAlert && (
        <EmailAlert
          email={pendingAlert}
          onConfirm={handleConfirm}
          onReject={handleReject}
        />
      )}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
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
            <Route path="/activity-expense"    element={<ActivityExpensePage />} />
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
