import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import { milestoneApi } from '../../api/personnelApi';
import EmailUploadSection from './EmailUploadSection';
import AutoParsingDisplay from './AutoParsingDisplay';
import InfoEditForm from './InfoEditForm';
import ChecklistSection from './ChecklistSection';
import ConfirmationSection from './ConfirmationSection';
import NotificationSection from './NotificationSection';



const SRMS_PERSON_FIELDS = [
  { key: 'company_name', label: '회사명', required: true },
  { key: 'name', label: '이름', required: true },
  { key: 'phone', label: '전화', required: true, placeholder: '010-0000-0000' },
  { key: 'external_email', label: '외부이메일', type: 'email', required: true },
  { key: 'birth_date', label: '생년월일', type: 'date', required: true },
  { key: 'position', label: '직급', required: true, placeholder: '사원/대리/과장...' },
];

const SRMS_PC_FIELDS = [
  { key: 'pc_type', label: 'PC 유형', type: 'select', required: true,
    options: ['노트북', '데스크탑', '태블릿'] },
  { key: 'residence_type', label: '상주/비상주', type: 'select', required: true,
    options: ['상주', '비상주'] },
  { key: 'model_name', label: '모델명', required: true, placeholder: 'LG Gram 15Z90P' },
  { key: 'serial_number', label: '시리얼번호', required: true },
  { key: 'mac_address', label: 'MAC주소', required: true, placeholder: 'XX:XX:XX:XX:XX:XX' },
  { key: 'os', label: 'OS', type: 'select', required: true,
    options: ['Windows 10', 'Windows 11', 'macOS', 'Linux'] },
  { key: 'ad_account', label: 'AD계정', required: true },
  { key: 'groupware_account', label: '그룹웨어 계정', required: true },
  { key: 'work_start_date', label: '업무 투입 일자', type: 'date', required: true },
  { key: 'internal_network', label: '사내망', type: 'fixed', options: ['Y'] },
  { key: 'security_exception', label: '보안예외', type: 'fixed', options: ['N'] },
  { key: 'sticker', label: '스티커', type: 'fixed', options: ['Y'] },
];

const CHECKLIST_M2S2 = [
  { key: 'sent_agreement', label: '보안 서약서를 협력사 인원에게 발송했나요?',
    description: '서약서 발송 버튼을 눌렀는지 확인' },
  { key: 'completed_agreement', label: '협력사 인원이 서약서를 완료했나요?',
    description: '협력사 인원이 서명·제출 완료' },
  { key: 'submitted_approval', label: '팀장님께 결재를 상신했나요?',
    description: '결재 시스템에서 상신 완료' },
  { key: 'completed_approval', label: '팀장님 결재가 완료되었나요?',
    description: '결재 시스템에서 승인 확인' },
];

// localStorage 유틸
const draftKey = (personId, m, s) => `pm_draft_${personId}_${m}_${s}`;
const loadDraft = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) || null; } catch { return null; }
};

const UploadConfirmRow = ({ checked, onChange }) => (
  <label
    style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: 12, marginTop: 16,
      borderRadius: 6, border: `2px solid ${checked ? '#111009' : '#DDD8D0'}`,
      background: checked ? '#EDE8E2' : '#F2EEE9', cursor: 'pointer',
    }}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={e => onChange(e.target.checked)}
      style={{ width: 18, height: 18, accentColor: '#111009' }}
    />
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#1A1716' }}>
        실제 시스템에 위 정보를 입력 완료했습니다.
      </div>
      <div style={{ fontSize: 11, color: '#9B938C' }}>
        체크하면 "다음" 버튼이 활성화됩니다.
      </div>
    </div>
  </label>
);

const NextButton = ({ onClick, disabled, saving, label = '다음 →', completeLabel }) => (
  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
    <button
      onClick={onClick}
      disabled={disabled || saving}
      style={{
        padding: '8px 24px', fontSize: 13, color: 'white', borderRadius: 6, border: 'none',
        cursor: disabled || saving ? 'not-allowed' : 'pointer',
        background: disabled || saving ? '#C4BAB0' : '#111009',
        fontWeight: 600,
      }}
    >
      {saving ? '저장 중...' : (completeLabel || label)}
    </button>
  </div>
);

const SourceEmailViewer = ({ sourceEmail }) => {
  if (!sourceEmail) {
    return (
      <div style={{ background: '#F2EEE9', border: '1px dashed #DDD8D0', borderRadius: 6, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: '#7A7470', fontWeight: 600 }}>연결된 이메일 없음</div>
        <div style={{ fontSize: 11, color: '#9B938C', marginTop: 4 }}>
          Power Automate를 통해 이메일이 수신되면 자동으로 여기에 표시됩니다.<br />
          수동 등록된 인원은 이메일이 연결되지 않습니다.
        </div>
      </div>
    );
  }
  return (
    <div style={{ border: '1px solid #DDD8D0', borderRadius: 6, overflow: 'hidden', marginBottom: 16 }}>
      <div style={{ background: '#111009', color: 'white', padding: '8px 14px', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span>수신된 이메일 원문</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, opacity: 0.7 }}>
          {sourceEmail.email_type === '퇴소' ? '퇴소' : '투입'} · {sourceEmail.received_at || ''}
        </span>
      </div>
      <div style={{ background: '#F2EEE9', padding: '10px 14px', borderBottom: '1px solid #DDD8D0' }}>
        <div style={{ fontSize: 11, color: '#7A7470', marginBottom: 4 }}>
          <span style={{ color: '#9B938C' }}>제목 </span>
          <strong style={{ color: '#1A1716' }}>{sourceEmail.subject || '(제목 없음)'}</strong>
        </div>
        <div style={{ fontSize: 11, color: '#7A7470' }}>
          <span style={{ color: '#9B938C' }}>발신 </span>
          {sourceEmail.sender_name} {sourceEmail.sender_email ? `<${sourceEmail.sender_email}>` : ''}
        </div>
      </div>
      <div style={{ padding: '10px 14px', maxHeight: 260, overflowY: 'auto', background: '#FAF8F5' }}>
        <pre style={{ margin: 0, fontSize: 11, color: '#3D3935', whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit', lineHeight: 1.7 }}>
          {sourceEmail.body || '(본문 없음)'}
        </pre>
      </div>
    </div>
  );
};

const M1S1Content = ({ personId, personData, onAdvance }) => {
  const DRAFT_KEY = draftKey(personId, 1, 1);
  const draft = loadDraft(DRAFT_KEY);
  const sourceEmail = personData?.full_data?.basic_info?.source_email || null;
  const alreadyDone = personData?.full_data?.milestone_1_hkim?.step_1?.status === 'completed';
  const existingSummary = personData?.full_data?.llm_summary || '';
  const [uploaded, setUploaded] = useState(draft?.uploaded ?? alreadyDone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [aiSummary, setAiSummary] = useState(existingSummary);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ uploaded }));
  }, [uploaded, DRAFT_KEY]);

  const handleSummarizeEmail = async () => {
    if (!sourceEmail?.body) return;
    try {
      const res = await axios.post(`/api/persons/${personId}/llm-summarize`, {
        content: sourceEmail.body,
        source_label: sourceEmail.subject || '이메일',
      });
      setAiSummary(res.data.summary);
    } catch (e) {
      setError('AI 요약 실패: ' + (e.response?.data?.detail || e.message));
    }
  };

  const handleSave = async () => {
    if (!uploaded) { setError('"실제 시스템 입력 완료"를 체크해주세요.'); return; }
    setSaving(true); setError('');
    try {
      const res = await milestoneApi.updateM1S1(personId, { uploaded_to_system: true });
      localStorage.removeItem(DRAFT_KEY);
      onAdvance(res.data.person);
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <p style={{ fontSize: 12, color: '#7A7470', margin: 0 }}>
          아래 이메일 내용을 참고하여{' '}
          <a
            href="https://scaportal.hmg-corp.io/SPI/sso/self/login"
            target="_blank" rel="noopener noreferrer"
            style={{ color: '#111009', fontWeight: 700, textDecoration: 'underline' }}
          >
            HKIM 시스템 ↗
          </a>
          에 직접 정보를 입력하세요.
        </p>
        {sourceEmail?.body && (
          <button
            onClick={handleSummarizeEmail}
            style={{
              padding: '4px 12px', fontSize: 11, background: '#111009',
              color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600,
            }}
          >
            AI 요약 생성
          </button>
        )}
      </div>

      {aiSummary && (
        <div style={{
          background: '#EDE8E2', border: '1px solid #DDD8D0', borderRadius: 8,
          padding: '12px 16px', marginBottom: 14,
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#7A7470', marginBottom: 6 }}>AI 요약</div>
          <div style={{ fontSize: 12, color: '#1A1716', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{aiSummary}</div>
        </div>
      )}

      <EmailUploadSection
        personId={personId}
        milestone={1}
        label="이메일 텍스트 파싱"
        hint="위 정보를 참고하여 HKIM 시스템에 직접 입력하세요."
        onParsed={() => {}}
      />

      <SourceEmailViewer sourceEmail={sourceEmail} />
      <UploadConfirmRow checked={uploaded} onChange={setUploaded} />
      {error && <p style={{ color: '#C44B3D', fontSize: 12, marginTop: 8 }}>{error}</p>}
      <NextButton onClick={handleSave} saving={saving} />
    </div>
  );
};

const M1S2Content = ({ personId, personData, onAdvance }) => {
  const DRAFT_KEY = draftKey(personId, 1, 2);
  const draft = loadDraft(DRAFT_KEY);
  const [kept, setKept] = useState(draft?.kept ?? null);
  const [docLocation, setDocLocation] = useState(
    draft?.docLocation ?? (personData?.full_data?.consent_doc_location || '')
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ kept, docLocation }));
  }, [kept, docLocation, DRAFT_KEY]);

  const handleNext = async () => {
    if (kept !== true) return;
    if (!docLocation.trim()) { setError('개인정보동의서 보관 위치를 입력해주세요.'); return; }
    setSaving(true); setError('');
    try {
      await axios.put(`/api/persons/${personId}/consent-doc`, { consent_doc_location: docLocation.trim() });
      const res = await milestoneApi.updateM1S2(personId, { original_kept: true });
      localStorage.removeItem(DRAFT_KEY);
      onAdvance(res.data.person);
    } catch (e) { setError(e.response?.data?.detail || e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <ConfirmationSection
        icon="📝" question="개인정보동의서 원본을 보관하셨나요?"
        description="협력사 인원이 작성·서명한 개인정보 동의서 원본 서류를 별도 보관해주세요."
        value={kept} onChange={setKept}
        yesLabel="예, 보관 완료 (Y)" noLabel="아직 미보관 (N)"
      />

      {kept === true && (
        <div style={{
          marginTop: 14, padding: '14px 16px',
          background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 8,
        }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#3D3935', marginBottom: 8 }}>
            개인정보동의서 보관 위치 <span style={{ color: '#C44B3D' }}>*</span>
          </label>
          <input
            className="form-input"
            value={docLocation}
            onChange={e => setDocLocation(e.target.value)}
            placeholder="예: \\공유드라이브\협력사관리\2026\프로젝트A\동의서"
            style={{ fontSize: 12 }}
          />
          <div style={{ fontSize: 11, color: '#9B938C', marginTop: 6 }}>
            공유 드라이브 경로, 클라우드 링크, 시스템 URL 등 어디에 저장했는지 기입하세요.
          </div>
        </div>
      )}

      {error && <p style={{ color: '#C44B3D', fontSize: 12, marginTop: 8 }}>{error}</p>}
      <NextButton onClick={handleNext} saving={saving} completeLabel="마일즈스톤 1 완료 →" />
    </div>
  );
};

const M2S1Content = ({ personId, personData, onAdvance }) => {
  const DRAFT_KEY = draftKey(personId, 2, 1);
  const draft = loadDraft(DRAFT_KEY);
  const sourceEmail = personData?.full_data?.basic_info?.source_email || null;
  const llmSummary  = personData?.full_data?.llm_summary || '';
  const alreadyDone = personData?.full_data?.milestone_2_access_card?.step_1?.status === 'completed';
  const [uploaded, setUploaded] = useState(draft?.uploaded ?? alreadyDone);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ uploaded }));
  }, [uploaded, DRAFT_KEY]);

  const handleSave = async () => {
    if (!uploaded) { setError('"실제 시스템 입력 완료"를 체크해주세요.'); return; }
    setSaving(true); setError('');
    try {
      const res = await milestoneApi.updateM2S1(personId, { uploaded_to_system: true });
      localStorage.removeItem(DRAFT_KEY);
      onAdvance(res.data.person);
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: '#7A7470', marginBottom: 12 }}>
        아래 인원정보를 참고하여{' '}
        <a
          href="https://hkass.hmckmc.co.kr/main.do"
          target="_blank" rel="noopener noreferrer"
          style={{ color: '#111009', fontWeight: 700, textDecoration: 'underline' }}
        >
          출입증 발급 시스템 ↗
        </a>
        에서 직접 정보를 입력하세요.
      </p>

      {llmSummary ? (
        <div style={{
          background: '#EDE8E2', border: '1px solid #DDD8D0', borderRadius: 8,
          padding: '12px 16px', marginBottom: 14,
        }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#7A7470', marginBottom: 6 }}>
            M1에서 추출된 인원 정보 (참고용)
          </div>
          <div style={{ fontSize: 12, color: '#1A1716', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{llmSummary}</div>
        </div>
      ) : (
        <div style={{
          background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 8,
          padding: '10px 14px', marginBottom: 14, fontSize: 12, color: '#9B938C',
        }}>
          M1 단계에서 AI 요약을 완료하면 인원정보가 여기에 표시됩니다.
        </div>
      )}

      <EmailUploadSection
        personId={personId}
        milestone={2}
        label="이메일 텍스트 파싱"
        hint="위 정보를 참고하여 출입증 발급 시스템에 직접 입력하세요."
        onParsed={() => {}}
      />

      <SourceEmailViewer sourceEmail={sourceEmail} />
      <UploadConfirmRow checked={uploaded} onChange={setUploaded} />
      {error && <p style={{ color: '#C44B3D', fontSize: 12, marginTop: 8 }}>{error}</p>}
      <NextButton onClick={handleSave} saving={saving} />
    </div>
  );
};

const M2S2Content = ({ personId, personData, onAdvance }) => {
  const DRAFT_KEY = draftKey(personId, 2, 2);
  const draft = loadDraft(DRAFT_KEY);
  const saved = personData?.full_data?.milestone_2_access_card?.step_2 || {};
  const [checks, setChecks] = useState(draft?.checks || {
    sent_agreement: saved.sent_agreement || false,
    completed_agreement: saved.completed_agreement || false,
    submitted_approval: saved.submitted_approval || false,
    completed_approval: saved.completed_approval || false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const allDone = Object.values(checks).every(Boolean);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ checks }));
  }, [checks, DRAFT_KEY]);

  const handleNext = async () => {
    if (!allDone) return;
    setSaving(true); setError('');
    try {
      const res = await milestoneApi.updateM2S2(personId, checks);
      localStorage.removeItem(DRAFT_KEY);
      onAdvance(res.data.person);
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <ChecklistSection title="서약서 & 결재 체크리스트" items={CHECKLIST_M2S2} values={checks} onChange={(k, v) => setChecks(c => ({ ...c, [k]: v }))} requiredAll />
      {error && <p style={{ color: '#C44B3D', fontSize: 12, marginTop: 8 }}>{error}</p>}
      <NextButton onClick={handleNext} saving={saving} />
    </div>
  );
};

const M2S3Content = ({ personId, personData, onAdvance }) => (
  <NotificationSection personId={personId} personData={personData} onComplete={onAdvance} />
);

const M3S1Content = ({ personId, onAdvance }) => {
  const DRAFT_KEY = draftKey(personId, 3, 1);
  const draft = loadDraft(DRAFT_KEY);
  const [exists, setExists] = useState(draft?.exists ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ exists }));
  }, [exists, DRAFT_KEY]);

  const handleNext = async () => {
    if (exists !== true) return;
    setSaving(true); setError('');
    try {
      const res = await milestoneApi.updateM3S1(personId, { project_exists: true });
      localStorage.removeItem(DRAFT_KEY);
      onAdvance(res.data.person);
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <ConfirmationSection
        icon="🗂" question="SRMS에 프로젝트가 이미 생성되어 있나요?"
        description="협력사 인원을 등록하려면 SRMS에 해당 프로젝트가 먼저 생성되어 있어야 합니다."
        value={exists} onChange={setExists}
        yesLabel="예, 프로젝트 존재함 (Y)" noLabel="미생성 — 진행 불가 (N)"
        noBlocked noBlockedMessage="SRMS에서 프로젝트를 먼저 생성한 후 다시 돌아오세요."
      />
      {error && <p style={{ color: '#C44B3D', fontSize: 12, marginTop: 8 }}>{error}</p>}
      <NextButton onClick={handleNext} saving={saving} />
    </div>
  );
};

const M3S2Content = ({ personId, personData, onAdvance }) => {
  const DRAFT_KEY = draftKey(personId, 3, 2);
  const draft = loadDraft(DRAFT_KEY);
  const saved = personData?.full_data?.milestone_3_srms?.step_2?.srms_person_data || {};
  const bi = personData?.full_data?.basic_info || {};
  const base = { company_name: bi.company || '', name: bi.name || '', ...saved };
  const [values, setValues] = useState(() => {
    if (draft?.values) return { ...base, ...draft.values };
    return base;
  });
  const [parseStatus, setParseStatus] = useState(null);
  const [uploaded, setUploaded] = useState(draft?.uploaded ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, uploaded }));
  }, [values, uploaded, DRAFT_KEY]);

  const handleSave = async () => {
    if (!values.company_name || !values.name) { setError('회사명, 이름은 필수 항목입니다.'); return; }
    if (!uploaded) { setError('"실제 시스템 입력 완료"를 체크해주세요.'); return; }
    setSaving(true); setError('');
    try {
      const res = await milestoneApi.updateM3S2(personId, { srms_person_data: values, uploaded_to_system: true });
      localStorage.removeItem(DRAFT_KEY);
      onAdvance(res.data.person);
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <EmailUploadSection personId={personId} milestone={3} onParsed={(data, status) => {
        setParseStatus(status);
        const mapped = {
          company_name: data.company_name || data.company || bi.company || '',
          name:         data.name || bi.name || '',
          phone:        data.phone || '',
          external_email: data.external_email || data.email || '',
          birth_date:   data.birth_date || '',
          position:     data.position || '',
        };
        setValues(v => ({
          ...v,
          ...Object.fromEntries(Object.entries(mapped).filter(([, val]) => val)),
        }));
      }} />
      {parseStatus && <AutoParsingDisplay fieldsStatus={parseStatus} confidence={Object.values(parseStatus).filter(v => v === 'extracted').length / Object.values(parseStatus).length * 100 | 0} />}
      <InfoEditForm fields={SRMS_PERSON_FIELDS} values={values} onChange={(k, v) => setValues(p => ({ ...p, [k]: v }))} />
      <UploadConfirmRow checked={uploaded} onChange={setUploaded} />
      {error && <p style={{ color: '#C44B3D', fontSize: 12, marginTop: 8 }}>{error}</p>}
      <NextButton onClick={handleSave} saving={saving} />
    </div>
  );
};

const M3S3Content = ({ personId, personData, onAdvance }) => {
  const DRAFT_KEY = draftKey(personId, 3, 3);
  const draft = loadDraft(DRAFT_KEY);
  const saved = personData?.full_data?.milestone_3_srms?.step_3?.srms_import_data || {};
  const base = { residence_type: '상주', os: 'Windows 10', internal_network: 'Y', security_exception: 'N', sticker: 'Y', ...saved };
  const [values, setValues] = useState(() => {
    if (draft?.values) return { ...base, ...draft.values };
    return base;
  });
  const [uploaded, setUploaded] = useState(draft?.uploaded ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, uploaded }));
  }, [values, uploaded, DRAFT_KEY]);

  const handleSave = async () => {
    if (!values.pc_type || !values.model_name || !values.serial_number) { setError('PC유형, 모델명, 시리얼번호는 필수 항목입니다.'); return; }
    if (!uploaded) { setError('"실제 시스템 입력 완료"를 체크해주세요.'); return; }
    setSaving(true); setError('');
    try {
      const res = await milestoneApi.updateM3S3(personId, { srms_import_data: values, uploaded_to_system: true });
      localStorage.removeItem(DRAFT_KEY);
      onAdvance(res.data.person);
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <InfoEditForm fields={SRMS_PC_FIELDS} values={values} onChange={(k, v) => setValues(p => ({ ...p, [k]: v }))} />
      <UploadConfirmRow checked={uploaded} onChange={setUploaded} />
      {error && <p style={{ color: '#C44B3D', fontSize: 12, marginTop: 8 }}>{error}</p>}
      <NextButton onClick={handleSave} saving={saving} completeLabel="모든 마일즈스톤 완료" />
    </div>
  );
};

const STEP_TITLES = {
  '1-1': '1-1. DM 이메일로 HKIM 정보 메꾸기',
  '1-2': '1-2. 개인정보동의서 원본 확인',
  '2-1': '2-1. DM 이메일로 출입증 정보 메꾸기',
  '2-2': '2-2. 서약서 & 결재 체크리스트',
  '2-3': '2-3. 출입증 발급 완료 통지',
  '3-1': '3-1. SRMS 프로젝트 존재 확인',
  '3-2': '3-2. SRMS 협력사 인원 정보 입력',
  '3-3': '3-3. SRMS PC 반입 이력 입력',
};

const MilestoneContent = ({ personId, personData, milestone, step, onAdvance }) => {
  const key = `${milestone}-${step}`;
  const title = STEP_TITLES[key] || '';

  return (
    <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 6, overflow: 'hidden' }}>
      <div style={{ padding: '10px 16px', color: '#1A1716', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, backgroundColor: '#C8C2BA' }}>
        <span style={{ width: 24, height: 24, background: 'rgba(0,0,0,0.10)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>
          {milestone}
        </span>
        {title}
      </div>
      <div style={{ padding: 16 }}>
        {key === '1-1' && <M1S1Content personId={personId} personData={personData} onAdvance={onAdvance} />}
        {key === '1-2' && <M1S2Content personId={personId} personData={personData} onAdvance={onAdvance} />}
        {key === '2-1' && <M2S1Content personId={personId} personData={personData} onAdvance={onAdvance} />}
        {key === '2-2' && <M2S2Content personId={personId} personData={personData} onAdvance={onAdvance} />}
        {key === '2-3' && <M2S3Content personId={personId} personData={personData} onAdvance={onAdvance} />}
        {key === '3-1' && <M3S1Content personId={personId} personData={personData} onAdvance={onAdvance} />}
        {key === '3-2' && <M3S2Content personId={personId} personData={personData} onAdvance={onAdvance} />}
        {key === '3-3' && <M3S3Content personId={personId} personData={personData} onAdvance={onAdvance} />}
      </div>
    </div>
  );
};

export default MilestoneContent;
