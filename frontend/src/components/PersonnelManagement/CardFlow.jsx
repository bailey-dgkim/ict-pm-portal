import React, { useState, useEffect, useCallback } from 'react';
import { personApi } from '../../api/personnelApi';

const FONT = "'Inter', -apple-system, sans-serif";

// ── Atomic sub-components ──────────────────────────────────────────────────────

const InfoBox = ({ type = 'info', message }) => {
  const cfg = {
    info:    { bg: 'rgba(74,125,181,0.08)',  border: '#4A7DB5',  color: '#2A5888', icon: 'ℹ️' },
    warning: { bg: 'rgba(168,120,10,0.08)',  border: '#A8780A',  color: '#7A5500', icon: '⚠️' },
    success: { bg: 'rgba(61,139,110,0.08)',  border: '#3D8B6E',  color: '#1E5E47', icon: '✅' },
  }[type] || { bg: 'rgba(74,125,181,0.08)', border: '#4A7DB5', color: '#2A5888', icon: 'ℹ️' };

  return (
    <div style={{
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      borderRadius: 6, padding: '10px 14px',
      fontSize: 12, color: cfg.color, lineHeight: 1.65, fontFamily: FONT,
    }}>
      {cfg.icon} {message}
    </div>
  );
};

const YesNoButtons = ({ value, onChange }) => (
  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
    {[
      { v: 'yes', label: '예',     selBg: 'rgba(61,139,110,0.1)',  selBorder: 'rgba(61,139,110,0.4)',  selColor: '#1E5E47' },
      { v: 'no',  label: '아니오', selBg: 'rgba(196,75,61,0.1)',   selBorder: 'rgba(196,75,61,0.4)',   selColor: '#9A2A1C' },
    ].map(({ v, label, selBg, selBorder, selColor }) => {
      const sel = value === v;
      return (
        <button key={v} onClick={() => onChange(v)} style={{
          padding: '0 28px', height: 40, borderRadius: 6,
          border: `1px solid ${sel ? selBorder : '#DDD8D0'}`,
          background: sel ? selBg : '#F2EEE9',
          color: sel ? selColor : '#3D3935',
          fontSize: 13, fontWeight: sel ? 700 : 400,
          cursor: 'pointer', transition: 'all 0.15s', fontFamily: FONT,
          display: 'inline-flex', alignItems: 'center', gap: 7,
        }}>
          <span style={{
            width: 13, height: 13, borderRadius: '50%', flexShrink: 0,
            border: `2px solid ${sel ? selColor : '#C8C2BA'}`,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {sel && <span style={{ width: 5, height: 5, borderRadius: '50%', background: selColor, display: 'block' }} />}
          </span>
          {label}
        </button>
      );
    })}
  </div>
);

const ChoiceButtons = ({ choices, value, onChange }) => (
  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
    {choices.map(({ val, label }) => {
      const sel = value === val;
      return (
        <button key={val} onClick={() => onChange(val)} style={{
          padding: '0 28px', height: 44, borderRadius: 6,
          border: `1px solid ${sel ? 'rgba(212,97,62,0.45)' : '#DDD8D0'}`,
          background: sel ? 'rgba(212,97,62,0.09)' : '#F2EEE9',
          color: sel ? '#B85230' : '#3D3935',
          fontSize: 13, fontWeight: sel ? 700 : 400,
          cursor: 'pointer', transition: 'all 0.15s', fontFamily: FONT,
        }}>
          {label}
        </button>
      );
    })}
  </div>
);

const ConditionalContent = ({ cond, answers, stepId, setExtra }) => {
  if (!cond) return null;
  const ek = `${stepId}_extra`;
  const { type, message, inputLabel, inputPlaceholder, selectLabel, options, buttonLabel } = cond;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
      {type === 'warning' && <InfoBox type="warning" message={message} />}
      {type === 'info' && <InfoBox type="info" message={message} />}

      {type === 'input' && (
        <>
          <InfoBox type="info" message={message} />
          {inputLabel && (
            <div>
              <label className="form-label">{inputLabel}</label>
              <input type="text" value={answers[ek] || ''} onChange={e => setExtra(ek, e.target.value)}
                placeholder={inputPlaceholder || ''} className="form-input" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
          )}
        </>
      )}

      {type === 'select' && (
        <>
          {message && <InfoBox type="info" message={message} />}
          <div>
            {selectLabel && <label className="form-label">{selectLabel}</label>}
            <select value={answers[ek] || ''} onChange={e => setExtra(ek, e.target.value)}
              className="form-input" style={{ width: 'auto' }}>
              <option value="">선택하세요</option>
              {(options || []).map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        </>
      )}

      {type === 'button' && (() => {
        const sentKey = `${stepId}_btn_sent`;
        const sent = answers[sentKey];
        const person = answers.person;
        const handleEmailClick = () => {
          if (cond.emailTo) {
            const name = person?.name || '';
            const company = person?.company || '';
            const subject = encodeURIComponent(`[퀵서비스 신청] ${name} (${company}) PC 반출`);
            const body = encodeURIComponent(`안녕하세요.\n\n퇴소 처리 중인 협력사 인원의 PC 반출 퀵서비스를 신청합니다.\n\n인원: ${name} (${company})\n\n감사합니다.`);
            window.open(`mailto:${cond.emailTo}?subject=${subject}&body=${body}`);
            setExtra(sentKey, true);
          }
        };
        return (
          <>
            {message && <InfoBox type="info" message={message} />}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button onClick={handleEmailClick} style={{
                padding: '8px 20px', borderRadius: 6, fontFamily: FONT,
                background: sent ? 'rgba(61,139,110,0.1)' : 'rgba(74,125,181,0.1)',
                color: sent ? '#1E5E47' : '#2A5888',
                border: `1px solid ${sent ? 'rgba(61,139,110,0.4)' : 'rgba(74,125,181,0.4)'}`,
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}>
                {sent ? '✓ 발송 완료' : (buttonLabel || '실행하기')}
              </button>
              {sent && <span style={{ fontSize: 11, color: '#1E5E47', fontWeight: 600 }}>이메일 클라이언트가 열렸습니다.</span>}
            </div>
          </>
        );
      })()}
    </div>
  );
};

const PersonGrid = ({ persons, selected, onSelect }) => {
  if (!persons.length) {
    return <div style={{ color: '#7A7470', fontSize: 13, padding: '16px 0' }}>인원 정보를 불러오는 중...</div>;
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))', gap: 10, marginTop: 4 }}>
      {persons.map(p => {
        const isSel = selected?.id === p.id;
        return (
          <div key={p.id} onClick={() => onSelect(p)} style={{
            border: `1px solid ${isSel ? 'rgba(212,97,62,0.45)' : '#DDD8D0'}`,
            borderRadius: 8, padding: '12px 14px', cursor: 'pointer',
            background: isSel ? 'rgba(212,97,62,0.07)' : '#F2EEE9',
            transition: 'all 0.15s', boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}>
            <div style={{ fontSize: 10, color: '#C8C2BA', marginBottom: 2, fontFamily: 'monospace' }}>{p.id}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#111009' }}>{p.name}</div>
            <div style={{ fontSize: 11, color: '#7A7470', marginTop: 2 }}>{p.company}</div>
            {isSel && <div style={{ fontSize: 11, color: '#1E5E47', fontWeight: 700, marginTop: 6 }}>✓ 선택됨</div>}
          </div>
        );
      })}
    </div>
  );
};

const StepContent = ({ step, answer, answers, onAnswer, onExtra, onPersonSelect, persons }) => {
  if (step.type === 'person_select') {
    return <PersonGrid persons={persons} selected={answer} onSelect={(p) => { onAnswer(p); onPersonSelect(); }} />;
  }
  if (step.type === 'yes_no') {
    const cond = step.conditional?.[answer];
    return (
      <>
        {step.note && <div style={{ fontSize: 11, color: '#7A7470', marginBottom: 10, fontStyle: 'italic' }}>※ {step.note}</div>}
        <YesNoButtons value={answer} onChange={onAnswer} />
        <ConditionalContent cond={cond} answers={answers} stepId={step.id} setExtra={onExtra} />
      </>
    );
  }
  if (step.type === 'choice') {
    const cond = step.conditional?.[answer];
    return (
      <>
        <ChoiceButtons choices={step.choices} value={answer} onChange={onAnswer} />
        <ConditionalContent cond={cond} answers={answers} stepId={step.id} setExtra={onExtra} />
      </>
    );
  }
  if (step.type === 'submit') {
    const ek = `${step.id}_input`;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {step.inputLabel && (
          <div>
            <label className="form-label">{step.inputLabel}</label>
            <input type="text" value={answers[ek] || ''} onChange={e => onExtra(ek, e.target.value)}
              placeholder={step.inputPlaceholder || ''} className="form-input" style={{ width: '100%', boxSizing: 'border-box' }} />
          </div>
        )}
        <div>
          <button onClick={() => onAnswer('submitted')} className="btn-primary" style={{ padding: '10px 28px', fontWeight: 700 }}>
            {step.submitLabel || '제출하기'}
          </button>
          {step.submitNote && <div style={{ fontSize: 11, color: '#7A7470', marginTop: 6 }}>{step.submitNote}</div>}
        </div>
      </div>
    );
  }
  return null;
};

// ── Completion screen ──────────────────────────────────────────────────────────

const CompletionScreen = ({ title, stepCount, onReset }) => (
  <div style={{
    background: '#F2EEE9', border: '1px solid rgba(61,139,110,0.3)',
    borderRadius: 14, textAlign: 'center', padding: '56px 32px',
    fontFamily: FONT, boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
  }}>
    <div style={{ fontSize: 52, marginBottom: 16 }}>🎉</div>
    <div style={{ fontSize: 20, fontWeight: 800, color: '#1E5E47', marginBottom: 8 }}>{title} 완료!</div>
    <div style={{ fontSize: 13, color: '#7A7470', marginBottom: 28 }}>{stepCount}개 항목을 모두 완료했습니다.</div>
    <button onClick={onReset} className="btn-primary" style={{ padding: '10px 28px', fontWeight: 700 }}>새로 시작하기</button>
  </div>
);

// ── Main CardFlow ──────────────────────────────────────────────────────────────

const CardFlow = ({ title, icon, steps, initialPerson }) => {
  const storageKey = `cardflow_${title}`;

  const [persons, setPersons] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey))?.currentIdx || 0; } catch { return 0; }
  });
  const [answers, setAnswers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey))?.answers || {}; } catch { return {}; }
  });
  const [showAll, setShowAll] = useState(false);
  const [done, setDone] = useState(false);
  const [expandedInList, setExpandedInList] = useState(steps[0]?.id || null);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    personApi.getAll().then(res => setPersons(res.data.persons || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (initialPerson) {
      setAnswers(prev => ({ ...prev, person: initialPerson }));
      setCurrentIdx(1);
      setExpandedInList(steps[1]?.id || null);
      setDone(false);
    }
  }, [initialPerson, steps]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify({ answers, currentIdx }));
  }, [answers, currentIdx, storageKey]);

  useEffect(() => {
    if (done) localStorage.removeItem(storageKey);
  }, [done, storageKey]);

  const setAnswer = useCallback((stepId, val) => setAnswers(prev => ({ ...prev, [stepId]: val })), []);
  const setExtra = useCallback((key, val) => setAnswers(prev => ({ ...prev, [key]: val })), []);

  const goTo = (idx) => { if (idx >= 0 && idx < steps.length) setCurrentIdx(idx); };
  const goNext = () => { if (currentIdx < steps.length - 1) setCurrentIdx(i => i + 1); else setDone(true); };
  const goPrev = () => { if (currentIdx > 0) setCurrentIdx(i => i - 1); };

  const completedCount = steps.filter(s => answers[s.id] !== undefined).length;
  const isLastStep = currentIdx === steps.length - 1;

  const handleReset = () => {
    localStorage.removeItem(storageKey);
    setDone(false); setAnswers({}); setCurrentIdx(0);
    setExpandedInList(steps[0]?.id || null);
  };

  const handleManualSave = () => {
    localStorage.setItem(storageKey, JSON.stringify({ answers, currentIdx }));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  if (done) return <CompletionScreen title={title} stepCount={steps.length} onReset={handleReset} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontFamily: FONT }}>
      {/* ── Flow header ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 16px',
        background: '#F2EEE9', border: '1px solid #DDD8D0',
        borderRadius: 10, boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}>
        <div style={{ fontWeight: 700, fontSize: 14, color: '#111009' }}>{icon} {title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 12, color: '#7A7470', userSelect: 'none' }}>
            <input type="checkbox" checked={showAll}
              onChange={e => { setShowAll(e.target.checked); if (e.target.checked) setExpandedInList(steps[currentIdx]?.id || null); }}
              style={{ width: 14, height: 14, accentColor: '#D4613E', cursor: 'pointer' }} />
            여러 질문 한 화면에 보기
          </label>
          <button onClick={handleManualSave} style={{
            padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600,
            background: savedToast ? 'rgba(61,139,110,0.1)' : '#F2EEE9',
            color: savedToast ? '#1E5E47' : '#7A7470',
            border: `1px solid ${savedToast ? 'rgba(61,139,110,0.4)' : '#DDD8D0'}`,
            cursor: 'pointer', transition: 'all 0.2s', fontFamily: FONT,
          }}>
            {savedToast ? '✓ 저장됨' : '임시 저장'}
          </button>
        </div>
      </div>

      {/* ── Progress summary ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 16px',
        background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 8,
      }}>
        <div style={{ fontSize: 12, color: '#7A7470', whiteSpace: 'nowrap', minWidth: 60 }}>
          <span style={{ fontWeight: 800, color: '#3D8B6E', fontSize: 14 }}>{completedCount}</span>
          <span style={{ color: '#C8C2BA' }}> / {steps.length} 완료</span>
        </div>
        <div style={{ display: 'flex', gap: 5, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {steps.map((s, i) => {
            const isComp = answers[s.id] !== undefined;
            const isCurr = !showAll && i === currentIdx;
            return (
              <div key={s.id} onClick={() => !showAll && goTo(i)} title={`${i + 1}. ${s.title}`} style={{
                width: 10, height: 10, borderRadius: '50%',
                background: isComp ? '#3D8B6E' : isCurr ? '#D4613E' : '#EDE8E2',
                cursor: showAll ? 'default' : 'pointer',
                transition: 'all 0.2s', flexShrink: 0,
                border: isCurr ? '2px solid rgba(212,97,62,0.5)' : 'none',
                boxSizing: 'border-box',
              }} />
            );
          })}
        </div>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#7A7470', whiteSpace: 'nowrap' }}>
          {showAll ? '전체 보기' : `${currentIdx + 1} / ${steps.length}`}
        </div>
      </div>

      {/* ── Single card mode ── */}
      {!showAll && (() => {
        const step = steps[currentIdx];
        const answer = answers[step.id];
        return (
          <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            {/* Step header */}
            <div style={{ padding: '14px 20px', background: '#F2EEE9', borderBottom: '1px solid #DDD8D0', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                background: answer !== undefined ? 'rgba(61,139,110,0.15)' : 'rgba(212,97,62,0.12)',
                border: `1px solid ${answer !== undefined ? 'rgba(61,139,110,0.4)' : 'rgba(212,97,62,0.35)'}`,
                color: answer !== undefined ? '#1E5E47' : '#B85230',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
              }}>
                {answer !== undefined ? '✓' : currentIdx + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#111009' }}>{step.title}</div>
              </div>
              {answer !== undefined && (
                <span style={{
                  fontSize: 11, fontWeight: 700, color: '#1E5E47',
                  background: 'rgba(61,139,110,0.1)', border: '1px solid rgba(61,139,110,0.3)',
                  padding: '2px 10px', borderRadius: 20,
                }}>✓ 완료</span>
              )}
            </div>

            {/* Step body */}
            <div style={{ padding: '24px 28px 20px' }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#111009', marginBottom: 18, lineHeight: 1.55 }}>
                {step.question}
              </div>
              <StepContent step={step} answer={answer} answers={answers}
                onAnswer={(val) => setAnswer(step.id, val)} onExtra={setExtra}
                onPersonSelect={goNext} persons={persons} />
            </div>

            {/* Navigation footer */}
            <div style={{ padding: '14px 20px', borderTop: '1px solid #DDD8D0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#FDFCFA' }}>
              <button onClick={goPrev} disabled={currentIdx === 0} style={{
                padding: '8px 18px', borderRadius: 6, fontSize: 13, fontWeight: 600,
                border: '1px solid #DDD8D0',
                cursor: currentIdx === 0 ? 'not-allowed' : 'pointer',
                background: currentIdx === 0 ? '#F2EEE9' : '#EDE8E2',
                color: currentIdx === 0 ? '#C8C2BA' : '#3D3935', fontFamily: FONT,
              }}>← 이전</button>

              <span style={{ fontSize: 12, color: '#C8C2BA', fontWeight: 500 }}>{currentIdx + 1} / {steps.length}</span>

              {isLastStep ? (
                <button onClick={() => setDone(true)} className="btn-primary" style={{ padding: '8px 22px', fontWeight: 700 }}>✓ 완료</button>
              ) : (
                <button onClick={goNext} style={{
                  padding: '8px 18px', borderRadius: 6, fontSize: 13, fontWeight: 600,
                  border: '1px solid #DDD8D0', cursor: 'pointer', background: '#F2EEE9',
                  color: '#3D3935', fontFamily: FONT,
                }}>다음 →</button>
              )}
            </div>
          </div>
        );
      })()}

      {/* ── List (all steps) mode ── */}
      {showAll && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {steps.map((step, idx) => {
            const answer = answers[step.id];
            const isDone = answer !== undefined;
            const isExpanded = expandedInList === step.id;

            return (
              <div key={step.id} style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div onClick={() => setExpandedInList(isExpanded ? null : step.id)} style={{
                  padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10,
                  cursor: 'pointer', background: '#F2EEE9',
                  borderBottom: isExpanded ? '1px solid #DDD8D0' : 'none',
                  userSelect: 'none',
                }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                    background: isDone ? 'rgba(61,139,110,0.15)' : 'rgba(212,97,62,0.1)',
                    border: `1px solid ${isDone ? 'rgba(61,139,110,0.4)' : 'rgba(212,97,62,0.3)'}`,
                    color: isDone ? '#1E5E47' : '#B85230',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700,
                  }}>
                    {isDone ? '✓' : idx + 1}
                  </div>
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: '#111009' }}>{step.title}</div>
                  {isDone && <span style={{ fontSize: 11, fontWeight: 700, color: '#1E5E47', marginRight: 6 }}>완료</span>}
                  <div style={{ color: '#C8C2BA', fontSize: 10 }}>{isExpanded ? '▲' : '▼'}</div>
                </div>

                {isExpanded && (
                  <div style={{ padding: '18px 20px' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#111009', marginBottom: 14, lineHeight: 1.5 }}>{step.question}</div>
                    <StepContent step={step} answer={answer} answers={answers}
                      onAnswer={(val) => setAnswer(step.id, val)} onExtra={setExtra}
                      onPersonSelect={() => {}} persons={persons} />
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button onClick={() => setDone(true)} className="btn-primary" style={{ padding: '10px 28px', fontWeight: 700 }}>
              ✓ 모든 절차 완료
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CardFlow;
