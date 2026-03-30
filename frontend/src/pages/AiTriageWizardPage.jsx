import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { aiTriageApi } from '../api/aiTriageApi';

// ── 질문 정의 ─────────────────────────────────────────────────────────────────

const STEPS = [
  {
    id: 1,
    label: '문제정의',
    questions: [
      {
        id: 'Q1', type: 'chip_text', label: '사용자가 누구인가?',
        options: ['상담사', '운영자', '개발자', '기타'],
      },
      {
        id: 'Q2', type: 'chip_text', label: '입력이 뭔가?',
        options: ['텍스트', '숫자', '이미지', '로그', '기타'],
      },
      {
        id: 'Q3', type: 'chip_text', label: '원하는 출력이 뭔가?',
        options: ['분류', '추천', '초안', '점수', '탐지', '예측', '기타'],
      },
      {
        id: 'Q4', type: 'chip_text', label: '업무 맥락은?',
        options: ['고객응대', '사내운영', '모니터링', '기타'],
      },
      {
        id: 'Q5', type: 'chip_text', label: '성공 KPI는?',
        options: ['속도', '정확도', '비용절감', 'CS감소', '기타'],
      },
    ],
  },
  {
    id: 2,
    label: '리스크 판정',
    questions: [
      { id: 'Q6', type: 'yes_no', label: 'AI 결과가 자동으로 실행되나?' },
      { id: 'Q7', type: 'yes_no', label: '틀리면 금전 영향이 있나?' },
      { id: 'Q8', type: 'yes_no', label: '틀리면 권한/승인 영향이 있나?' },
      { id: 'Q9', type: 'yes_no', label: '틀리면 법무/컴플라이언스 영향이 있나?' },
      { id: 'Q10', type: 'yes_no', label: '틀리면 개인정보/안전 영향이 있나?' },
    ],
  },
  {
    id: 3,
    label: 'AI 방식 선택',
    questions: [
      {
        id: 'Q11', type: 'multi_select', label: '해당하는 AI 유형을 모두 선택하라 (복수 가능)',
        options: [
          { value: 'classification', label: '분류' },
          { value: 'extraction', label: '추출' },
          { value: 'recommendation', label: '추천' },
          { value: 'llm', label: '생성(LLM)' },
          { value: 'anomaly', label: '이상탐지' },
          { value: 'prediction', label: '예측' },
          { value: 'rag', label: '사내지식Q&A(RAG)' },
        ],
      },
    ],
  },
  {
    id: 4,
    label: '데이터/보안',
    questions: [
      { id: 'Q12', type: 'yes_no', label: '개인정보/기밀정보가 포함되나?' },
      { id: 'Q13', type: 'yes_no', label: '외부 클라우드 AI 사용 가능한가?' },
      { id: 'Q14', type: 'yes_no', label: '대화/처리 로그를 저장해도 되나?' },
    ],
  },
  {
    id: 5,
    label: '평가',
    questions: [
      {
        id: 'Q15', type: 'yes_no',
        label: '대표 상황(질문/문서/케이스) 100~500개를 모을 수 있나?',
      },
    ],
  },
  {
    id: 6,
    label: '운영',
    questions: [
      { id: 'Q16', type: 'number_text', label: '월 비용 상한은? (원)', placeholder: '예: 500000' },
      { id: 'Q17', type: 'number_text', label: '허용 지연시간은? (초)', placeholder: '예: 3' },
      { id: 'Q18', type: 'yes_no', label: 'AI 기능 끄기(토글)와 기존 로직 대체 준비가 가능한가?' },
    ],
  },
];

// ── 리스크 실시간 판정 (프론트용) ─────────────────────────────────────────────
function calcRiskPreview(answers) {
  const yn = v => String(v || '').toLowerCase() === 'yes';
  const q6 = yn(answers.Q6);
  const q7 = yn(answers.Q7), q8 = yn(answers.Q8), q9 = yn(answers.Q9), q10 = yn(answers.Q10);
  const impact = q7 || q8 || q9 || q10;
  if (q6 && impact) return 'High';
  if (!q6 && impact) return 'Medium';
  const answered = ['Q6', 'Q7', 'Q8', 'Q9', 'Q10'].every(k => answers[k]);
  return answered ? 'Low' : null;
}

// ── 하위 컴포넌트 ─────────────────────────────────────────────────────────────

const YesNoField = ({ value, onChange }) => (
  <div style={{ display: 'flex', gap: 8 }}>
    {[{ v: 'yes', label: '예' }, { v: 'no', label: '아니오' }].map(({ v, label }) => (
      <button
        key={v}
        onClick={() => onChange(value === v ? '' : v)}
        style={{
          padding: '8px 24px',
          borderRadius: 6,
          border: `2px solid ${value === v ? '#1F4E78' : '#ddd'}`,
          background: value === v ? '#1F4E78' : 'white',
          color: value === v ? 'white' : '#555',
          fontWeight: value === v ? 700 : 400,
          fontSize: 13,
          cursor: 'pointer',
          transition: 'all 0.15s',
        }}
      >
        {label}
      </button>
    ))}
  </div>
);

const ChipTextField = ({ value, onChange, options }) => {
  const [text, setText] = useState('');

  useEffect(() => {
    if (value && !options.includes(value)) setText(value);
    else setText('');
  }, [value, options]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => { onChange(opt); setText(''); }}
            style={{
              padding: '6px 14px',
              borderRadius: 20,
              border: `1.5px solid ${value === opt ? '#1F4E78' : '#ddd'}`,
              background: value === opt ? '#1F4E78' : 'white',
              color: value === opt ? 'white' : '#555',
              fontSize: 12,
              fontWeight: value === opt ? 700 : 400,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {opt}
          </button>
        ))}
      </div>
      <input
        style={{
          border: '1px solid #ddd',
          borderRadius: 6,
          padding: '7px 10px',
          fontSize: 13,
          width: '100%',
        }}
        placeholder="직접 입력..."
        value={text}
        onChange={e => { setText(e.target.value); onChange(e.target.value); }}
      />
    </div>
  );
};

const MultiSelectField = ({ value = [], onChange, options }) => {
  const toggle = (v) => {
    const current = Array.isArray(value) ? value : [];
    onChange(current.includes(v) ? current.filter(x => x !== v) : [...current, v]);
  };

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {options.map(opt => {
        const selected = Array.isArray(value) && value.includes(opt.value);
        return (
          <button
            key={opt.value}
            onClick={() => toggle(opt.value)}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: `2px solid ${selected ? '#1F4E78' : '#ddd'}`,
              background: selected ? '#1F4E78' : 'white',
              color: selected ? 'white' : '#555',
              fontSize: 13,
              fontWeight: selected ? 700 : 400,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {selected ? '✓ ' : ''}{opt.label}
          </button>
        );
      })}
    </div>
  );
};

const NumberTextField = ({ value, onChange, placeholder }) => (
  <input
    type="text"
    inputMode="numeric"
    style={{
      border: '1px solid #ddd',
      borderRadius: 6,
      padding: '8px 12px',
      fontSize: 13,
      width: 200,
    }}
    placeholder={placeholder}
    value={value || ''}
    onChange={e => onChange(e.target.value)}
  />
);

// ── 메인 위저드 ───────────────────────────────────────────────────────────────

const AiTriageWizardPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [triageId, setTriageId] = useState(id || null);
  const [title, setTitle] = useState('');
  const [answers, setAnswers] = useState({});
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [error, setError] = useState('');

  // 기존 draft 로드
  useEffect(() => {
    if (!id) return;
    aiTriageApi.getById(id).then(res => {
      const item = res.data.item;
      if (item.status === 'submitted') {
        navigate(`/ai-triage/${id}`, { replace: true });
        return;
      }
      setTitle(item.title || '');
      setAnswers(item.answers || {});
    }).catch(() => navigate('/ai-triage'));
  }, [id, navigate]);

  const setAnswer = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const riskPreview = calcRiskPreview(answers);
  const isHighRisk = riskPreview === 'High';

  // 현재 step 필수 답변 완성 여부
  const isStepComplete = useCallback((stepIdx) => {
    const step = STEPS[stepIdx - 1];
    return step.questions.every(q => {
      const v = answers[q.id];
      if (q.type === 'multi_select') return Array.isArray(v) && v.length > 0;
      if (q.type === 'yes_no') return v === 'yes' || v === 'no';
      return v && String(v).trim() !== '';
    });
  }, [answers]);

  const saveDraft = async (silent = false) => {
    if (!title.trim()) { setError('프로젝트명을 입력하세요.'); return false; }
    setSaving(true);
    setError('');
    try {
      if (!triageId) {
        const res = await aiTriageApi.createDraft({ title, answers });
        const newId = res.data.item.id;
        setTriageId(newId);
        window.history.replaceState(null, '', `/ai-triage/${newId}/edit`);
      } else {
        await aiTriageApi.updateDraft(triageId, { title, answers });
      }
      if (!silent) { setSaveMsg('저장됨'); setTimeout(() => setSaveMsg(''), 2000); }
      return true;
    } catch (e) {
      setError(e.response?.data?.detail || '저장 실패');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    // 모든 step 완성 여부 확인
    const incompleteStep = STEPS.find((_, i) => !isStepComplete(i + 1));
    if (incompleteStep) {
      setError(`Step ${incompleteStep.id} (${incompleteStep.label}) 의 모든 항목을 입력해주세요.`);
      setCurrentStep(incompleteStep.id);
      return;
    }
    const saved = await saveDraft(true);
    if (!saved) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await aiTriageApi.submit(triageId);
      navigate(`/ai-triage/${res.data.item.id}`);
    } catch (e) {
      setError(e.response?.data?.detail || '제출 실패');
    } finally {
      setSubmitting(false);
    }
  };

  const progress = Math.round((STEPS.filter((_, i) => isStepComplete(i + 1)).length / STEPS.length) * 100);

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#1F4E78' }}>AI 의사결정 프레임 작성</div>
          <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>6단계 입력 후 룰 엔진이 자동으로 판정합니다</div>
        </div>
        <button className="btn-secondary" onClick={() => navigate('/ai-triage')} style={{ fontSize: 12 }}>
          ← 목록
        </button>
      </div>

      {/* High 리스크 경고 배너 */}
      {isHighRisk && (
        <div style={{
          background: '#fdf2f2',
          border: '1.5px solid #e74c3c',
          borderRadius: 8,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <div style={{ fontWeight: 700, color: '#c0392b', fontSize: 13 }}>High 리스크 감지</div>
            <div style={{ fontSize: 12, color: '#922b21' }}>
              자동 실행 + 금전/권한/법무/개인정보 영향이 있습니다. 휴먼 승인(HITL) 및 감사로그가 필수입니다.
            </div>
          </div>
        </div>
      )}

      {/* 프로젝트명 */}
      <div className="card">
        <label style={{ fontSize: 12, fontWeight: 700, color: '#555', display: 'block', marginBottom: 6 }}>
          프로젝트명 <span style={{ color: '#e74c3c' }}>*</span>
        </label>
        <input
          className="form-input"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="AI 프로젝트 이름을 입력하세요"
          style={{ fontSize: 14 }}
        />
      </div>

      {/* 진행률 + Step 탭 */}
      <div className="card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: '#888' }}>전체 진행률</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#1F4E78' }}>{progress}%</div>
        </div>
        <div style={{ background: '#e8eaf0', borderRadius: 4, height: 6, marginBottom: 16 }}>
          <div style={{
            width: `${progress}%`,
            height: '100%',
            background: '#1F4E78',
            borderRadius: 4,
            transition: 'width 0.3s',
          }} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {STEPS.map((step, i) => {
            const done = isStepComplete(i + 1);
            const active = currentStep === step.id;
            return (
              <button
                key={step.id}
                onClick={() => setCurrentStep(step.id)}
                style={{
                  flex: 1,
                  padding: '8px 4px',
                  borderRadius: 6,
                  border: `2px solid ${active ? '#1F4E78' : done ? '#27ae60' : '#e0e0e0'}`,
                  background: active ? '#1F4E78' : done ? '#f0fdf4' : 'white',
                  color: active ? 'white' : done ? '#27ae60' : '#888',
                  fontSize: 11,
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.15s',
                }}
              >
                <div>{done && !active ? '✓' : step.id}</div>
                <div style={{ fontSize: 10, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {step.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 현재 Step 질문들 */}
      {STEPS.filter(s => s.id === currentStep).map(step => (
        <div key={step.id} className="card">
          <div style={{ fontSize: 14, fontWeight: 800, color: '#1F4E78', marginBottom: 20 }}>
            Step {step.id}: {step.label}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {step.questions.map(q => (
              <div key={q.id}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 10 }}>
                  <span style={{ color: '#1F4E78', marginRight: 6, fontSize: 11 }}>{q.id}</span>
                  {q.label}
                </div>
                {q.type === 'yes_no' && (
                  <YesNoField value={answers[q.id] || ''} onChange={v => setAnswer(q.id, v)} />
                )}
                {q.type === 'chip_text' && (
                  <ChipTextField
                    value={answers[q.id] || ''}
                    onChange={v => setAnswer(q.id, v)}
                    options={q.options}
                  />
                )}
                {q.type === 'multi_select' && (
                  <MultiSelectField
                    value={answers[q.id] || []}
                    onChange={v => setAnswer(q.id, v)}
                    options={q.options}
                  />
                )}
                {q.type === 'number_text' && (
                  <NumberTextField
                    value={answers[q.id] || ''}
                    onChange={v => setAnswer(q.id, v)}
                    placeholder={q.placeholder}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* 에러 */}
      {error && (
        <div style={{
          background: '#fdf2f2',
          border: '1px solid #f5c6cb',
          borderRadius: 6,
          padding: '10px 14px',
          fontSize: 12,
          color: '#721c24',
        }}>
          {error}
        </div>
      )}

      {/* 하단 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 32 }}>
        <button
          className="btn-secondary"
          onClick={() => setCurrentStep(s => Math.max(1, s - 1))}
          disabled={currentStep === 1}
          style={{ fontSize: 12 }}
        >
          ← 이전
        </button>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {saveMsg && <span style={{ fontSize: 12, color: '#27ae60' }}>✓ {saveMsg}</span>}
          <button
            className="btn-secondary"
            onClick={() => saveDraft(false)}
            disabled={saving}
            style={{ fontSize: 12 }}
          >
            {saving ? '저장 중...' : '임시저장'}
          </button>

          {currentStep < STEPS.length ? (
            <button
              className="btn-primary"
              onClick={() => setCurrentStep(s => Math.min(STEPS.length, s + 1))}
              style={{ fontSize: 12 }}
            >
              다음 →
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
              style={{
                background: isHighRisk ? '#c0392b' : '#1F4E78',
                fontSize: 12,
              }}
            >
              {submitting ? '판정 중...' : (isHighRisk ? '⚠️ 제출 (High 리스크 확인)' : '제출 → 결과 생성')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiTriageWizardPage;
