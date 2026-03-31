import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import { milestoneApi } from '../../api/personnelApi';
import ProgressBar from './ProgressBar';
import MilestoneNavigation from './MilestoneNavigation';
import MilestoneContent from './MilestoneContent';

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
      const list = res.data.projects || [];
      setProjects(list);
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
    <div style={{ maxWidth: 480, margin: '32px auto' }}>
      <div style={{ background: 'white', border: '1px solid #e0e0e0', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <div style={{ padding: '16px 20px', color: 'white', backgroundColor: '#1F4E78' }}>
          <div style={{ fontWeight: 800, fontSize: 14 }}>👤 신규 협력사 인원 등록</div>
          <div style={{ fontSize: 11, color: '#90CAF9', marginTop: 2 }}>
            기본 정보를 입력하면 관리 ID(CPM-XXXX)가 자동 생성됩니다.
          </div>
        </div>
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>

          {/* 프로젝트 선택 (필수) */}
          <div>
            <label className="form-label required">프로젝트명</label>
            {projects.length === 0 ? (
              <div style={{ background: '#FFF8C5', border: '1px solid #D4A017', borderRadius: 6, padding: '10px 14px', fontSize: 12, color: '#7D4E00' }}>
                등록된 프로젝트가 없습니다.{' '}
                <a href="/process" style={{ color: '#0969DA', fontWeight: 600 }}>
                  → 업무 프로세스에서 프로젝트를 먼저 등록하세요
                </a>
              </div>
            ) : (
              <select
                className="form-input"
                value={projectName}
                onChange={e => setProjectName(e.target.value)}
              >
                <option value="">프로젝트를 선택하세요</option>
                {projects.map(p => (
                  <option key={p.id} value={p.name}>{p.name}</option>
                ))}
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
            <div style={{ background: '#fdf2f2', border: '1px solid #f5c6cb', borderRadius: 4, padding: '8px 12px', fontSize: 12, color: '#721c24' }}>
              {error}
            </div>
          )}
          <button
            onClick={handleSubmit} disabled={loading || projects.length === 0}
            style={{ padding: '10px', color: 'white', fontWeight: 700, borderRadius: 6, border: 'none', cursor: (loading || projects.length === 0) ? 'not-allowed' : 'pointer', background: (loading || projects.length === 0) ? '#999' : '#1F4E78', fontSize: 13 }}
          >
            {loading ? '등록 중...' : '등록 시작 →'}
          </button>
          <p style={{ fontSize: 11, color: '#aaa', textAlign: 'center' }}>
            등록 후 HKIM → 출입증 발급 → SRMS 순서로 절차를 진행합니다.
          </p>
        </div>
      </div>
    </div>
  );
};

const CompletionScreen = ({ personData, onAddNew }) => {
  const bi = personData?.basic_info || {};
  return (
    <div style={{ maxWidth: 520, margin: '32px auto' }}>
      <div style={{ background: 'white', border: '1px solid #c3e6cb', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <div style={{ padding: '16px 20px', color: 'white', backgroundColor: '#27AE60' }}>
          <div style={{ fontWeight: 800, fontSize: 14 }}>🎉 모든 절차 완료!</div>
          <div style={{ fontSize: 11, color: '#D5F5E3', marginTop: 2 }}>
            {personData?.id} — {bi.company} / {bi.name}
          </div>
        </div>
        <div style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: '#555', marginBottom: 4 }}>
              <span>전체 진행률</span><span style={{ color: '#27AE60' }}>100%</span>
            </div>
            <div style={{ height: 10, background: '#f0f0f0', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '100%', background: '#2ECC71', borderRadius: 5 }} />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
            {[{ icon: '🔑', label: 'M1 HKIM 등록' }, { icon: '🚪', label: 'M2 출입증 발급' }, { icon: '💻', label: 'M3 SRMS 등록' }].map(({ icon, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#f0faf4', border: '1px solid #c3e6cb', borderRadius: 6, padding: '8px 12px' }}>
                <span style={{ fontSize: 16 }}>{icon}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#155724', flex: 1, textAlign: 'left' }}>{label}</span>
                <span className="badge badge-green">완료</span>
              </div>
            ))}
          </div>
          <button onClick={onAddNew} style={{ padding: '10px 32px', color: 'white', fontWeight: 700, borderRadius: 6, border: 'none', cursor: 'pointer', background: '#1F4E78', fontSize: 13 }}>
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
