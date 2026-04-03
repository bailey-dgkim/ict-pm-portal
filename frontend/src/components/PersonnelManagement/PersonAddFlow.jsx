import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import { milestoneApi } from '../../api/personnelApi';
import ProgressBar from './ProgressBar';
import MilestoneNavigation from './MilestoneNavigation';
import MilestoneContent from './MilestoneContent';

const FONT = "'Inter', -apple-system, sans-serif";

function normalizePerson(rawPerson) {
  if (!rawPerson) return null;
  const os = rawPerson.overall_status || {};
  return {
    ...rawPerson,
    full_data: rawPerson,
    progress_rate: os.overall_progress || 0,
    current_milestone: os.current_milestone || 1,
    current_step: os.current_step || 1,
    milestone_status: {
      hkim: rawPerson.milestone_1_hkim?.status || 'not_started',
      access_card: rawPerson.milestone_2_access_card?.status || 'not_started',
      srms: rawPerson.milestone_3_srms?.status || 'not_started',
    },
  };
}

const InitForm = ({ onCreated }) => {
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [company, setCompany] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('/api/projects').then(res => {
      setProjects(res.data.projects || []);
    }).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!projectName.trim()) { setError('프로젝트를 선택하세요.'); return; }
    if (!company.trim() || !name.trim()) { setError('회사명과 이름을 모두 입력하세요.'); return; }
    setLoading(true); setError('');
    try {
      const res = await milestoneApi.init({ company: company.trim(), name: name.trim(), project_name: projectName.trim() });
      onCreated(res.data.person);
    } catch (e) {
      setError(e.response?.data?.detail || e.message || '초기화 오류가 발생했습니다.');
    } finally { setLoading(false); }
  };

  const onKey = (e) => { if (e.key === 'Enter') handleSubmit(); };

  return (
    <div style={{ maxWidth: 480, margin: '32px auto', fontFamily: FONT }}>
      <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        {/* Header */}
        <div style={{ padding: '16px 22px', background: '#F2EEE9', borderBottom: '1px solid #DDD8D0' }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#111009' }}>신규 협력사 인원 등록</div>
          <div style={{ fontSize: 11, color: '#7A7470', marginTop: 3 }}>
            기본 정보 입력 시 관리 ID(CPM-XXXX)가 자동 생성됩니다.
          </div>
        </div>

        <div style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="form-label required">프로젝트명</label>
            {projects.length === 0 ? (
              <div style={{
                background: 'rgba(168,120,10,0.07)', border: '1px solid rgba(168,120,10,0.3)',
                borderRadius: 6, padding: '10px 14px', fontSize: 12, color: '#7A5500',
              }}>
                등록된 프로젝트가 없습니다.{' '}
                <a href="/process" style={{ color: '#4A7DB5', fontWeight: 600 }}>
                  → 업무 프로세스에서 먼저 등록하세요
                </a>
              </div>
            ) : (
              <select className="form-input" value={projectName} onChange={e => setProjectName(e.target.value)}>
                <option value="">프로젝트를 선택하세요</option>
                {projects.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
            )}
          </div>
          <div>
            <label className="form-label required">회사명</label>
            <input className="form-input" value={company} onChange={e => setCompany(e.target.value)} onKeyDown={onKey} placeholder="협력사 회사명을 입력하세요" />
          </div>
          <div>
            <label className="form-label required">이름</label>
            <input className="form-input" value={name} onChange={e => setName(e.target.value)} onKeyDown={onKey} placeholder="협력사 인원 성명을 입력하세요" />
          </div>
          {error && (
            <div style={{
              background: 'rgba(196,75,61,0.08)', border: '1px solid rgba(196,75,61,0.3)',
              borderRadius: 6, padding: '8px 12px', fontSize: 12, color: '#9A2A1C',
            }}>
              {error}
            </div>
          )}
          <button
            onClick={handleSubmit}
            disabled={loading || projects.length === 0}
            className="btn-primary"
            style={{ padding: '10px', fontWeight: 700, fontSize: 13, width: '100%' }}
          >
            {loading ? '등록 중...' : '등록 시작 →'}
          </button>
          <p style={{ fontSize: 11, color: '#7A7470', textAlign: 'center', margin: 0 }}>
            등록 후 HKIM → 출입증 발급 → SRMS 순서로 진행합니다.
          </p>
        </div>
      </div>
    </div>
  );
};

const CompletionScreen = ({ personData, onAddNew }) => {
  const bi = personData?.basic_info || {};
  return (
    <div style={{ maxWidth: 520, margin: '32px auto', fontFamily: FONT }}>
      <div style={{ background: '#F2EEE9', border: '1px solid rgba(61,139,110,0.3)', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        {/* Header */}
        <div style={{ padding: '16px 22px', background: 'rgba(61,139,110,0.07)', borderBottom: '1px solid rgba(61,139,110,0.2)' }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#1E5E47' }}>🎉 모든 절차 완료!</div>
          <div style={{ fontSize: 11, color: '#7A7470', marginTop: 3 }}>
            {personData?.id} — {bi.company} / {bi.name}
          </div>
        </div>

        <div style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: '#7A7470', marginBottom: 6 }}>
              <span>전체 진행률</span>
              <span style={{ color: '#1E5E47' }}>100%</span>
            </div>
            <div style={{ height: 8, background: '#EDE8E2', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '100%', background: 'linear-gradient(90deg, #3D8B6E, #4A7DB5)', borderRadius: 4 }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
            {[
              { icon: '🔑', label: 'M1 HKIM 등록' },
              { icon: '🚪', label: 'M2 출입증 발급' },
              { icon: '💻', label: 'M3 SRMS 등록' },
            ].map(({ icon, label }) => (
              <div key={label} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'rgba(61,139,110,0.07)',
                border: '1px solid rgba(61,139,110,0.2)',
                borderRadius: 8, padding: '10px 14px',
              }}>
                <span style={{ fontSize: 16 }}>{icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1E5E47', flex: 1, textAlign: 'left' }}>{label}</span>
                <span className="badge badge-green">완료</span>
              </div>
            ))}
          </div>

          <button onClick={onAddNew} className="btn-primary" style={{ padding: '10px 32px', fontWeight: 700, fontSize: 13 }}>
            + 다른 인원 등록
          </button>
        </div>
      </div>
    </div>
  );
};

const PersonAddFlow = () => {
  const [personData, setPersonData] = useState(null);
  const [activeMilestone, setActiveMilestone] = useState(1);
  const [activeStep, setActiveStep] = useState(1);
  const [savedToast, setSavedToast] = useState(false);
  const toastTimerRef = React.useRef(null);

  const handleCreated = useCallback((rawPerson) => {
    const nd = normalizePerson(rawPerson);
    setPersonData(nd);
    setActiveMilestone(nd.current_milestone || 1);
    setActiveStep(nd.current_step || 1);
  }, []);

  const handleAdvance = useCallback((rawPerson) => {
    const nd = normalizePerson(rawPerson);
    setPersonData(nd);
    setActiveMilestone(nd.current_milestone || 1);
    setActiveStep(nd.current_step || 1);
  }, []);

  const handleStepClick = useCallback((ms, step) => {
    setActiveMilestone(ms);
    setActiveStep(step);
  }, []);

  const handleAddNew = useCallback(() => {
    setPersonData(null);
    setActiveMilestone(1);
    setActiveStep(1);
  }, []);

  if (!personData) return <InitForm onCreated={handleCreated} />;
  if (personData.progress_rate === 100) return <CompletionScreen personData={personData} onAddNew={handleAddNew} />;

  const handleManualSave = () => {
    // localStorage에 이미 각 스텝별로 자동저장 중 — UI 피드백만 제공
    setSavedToast(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 임시저장 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
        {savedToast && (
          <span style={{ fontSize: 11, color: '#3D8B6E', fontWeight: 600 }}>임시 저장됨</span>
        )}
        <button
          onClick={handleManualSave}
          className="btn-secondary"
          style={{ padding: '5px 14px', fontSize: 12 }}
        >
          임시저장
        </button>
      </div>
      <ProgressBar
        overallProgress={personData.progress_rate}
        milestoneStatus={personData.milestone_status}
        currentMilestone={personData.current_milestone}
      />
      <MilestoneNavigation
        activeMilestone={activeMilestone}
        activeStep={activeStep}
        milestoneStatus={personData.milestone_status}
        onStepClick={handleStepClick}
        personData={personData}
        renderContent={(ms, step) => (
          <MilestoneContent
            personId={personData.id}
            personData={personData}
            milestone={ms}
            step={step}
            onAdvance={handleAdvance}
          />
        )}
      />
    </div>
  );
};

export default PersonAddFlow;
