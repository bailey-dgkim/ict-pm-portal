import React, { useState, useEffect, useCallback } from 'react';
import { personApi } from '../../api/personnelApi';

// ── Atomic sub-components ──────────────────────────────────────────────────────

const InfoBox = ({ type = 'info', message }) => {
  const cfg = {
    info:    { bg: '#EBF5FB', border: '#AED6F1', color: '#1A5276', icon: 'ℹ️' },
    warning: { bg: '#FEF5E7', border: '#F9CA74', color: '#D68910', icon: '⚠️' },
    success: { bg: '#EAFAF1', border: '#A9DFBF', color: '#1E8449', icon: '✅' },
  }[type] || { bg: '#EBF5FB', border: '#AED6F1', color: '#1A5276', icon: 'ℹ️' };

  return (
    <div style={{
      background: cfg.bg, border: `1px solid ${cfg.border}`,
      borderRadius: 6, padding: '10px 14px',
      fontSize: 12, color: cfg.color, lineHeight: 1.65,
    }}>
      {cfg.icon} {message}
    </div>
  );
};

const YesNoButtons = ({ value, onChange }) => (
  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
    {[
      { v: 'yes', label: '예', color: '#27AE60' },
      { v: 'no',  label: '아니오', color: '#E74C3C' },
    ].map(({ v, label, color }) => {
      const sel = value === v;
      return (
        <button key={v} onClick={() => onChange(v)} style={{
          padding: '0 28px', height: 40, borderRadius: 6,
          border: `1px solid ${sel ? color : '#DDDDDD'}`,
          background: sel ? color : '#FFFFFF',
          color: sel ? 'white' : '#555', fontSize: 13,
          fontWeight: sel ? 700 : 400, cursor: 'pointer', transition: 'all 0.15s',
          display: 'inline-flex', alignItems: 'center', gap: 7,
        }}>
          <span style={{
            width: 13, height: 13, borderRadius: '50%', flexShrink: 0,
            border: `2px solid ${sel ? 'rgba(255,255,255,0.8)' : '#BBBBBB'}`,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {sel && <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'white', display: 'block' }} />}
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
          border: `1px solid ${sel ? '#2C3E50' : '#DDDDDD'}`,
          background: sel ? '#2C3E50' : '#FFFFFF',
          color: sel ? 'white' : '#333', fontSize: 13,
          fontWeight: sel ? 700 : 400, cursor: 'pointer', transition: 'all 0.15s',
        }}>
          {label}
        </button>
      );
    })}
  </div>
);

// Renders conditional content shown after making a choice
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
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 5 }}>
                {inputLabel}
              </label>
              <input
                type="text"
                value={answers[ek] || ''}
                onChange={e => setExtra(ek, e.target.value)}
                placeholder={inputPlaceholder || ''}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  border: '1px solid #DDD', borderRadius: 4,
                  padding: '8px 10px', fontSize: 12,
                }}
              />
            </div>
          )}
        </>
      )}

      {type === 'select' && (
        <>
          {message && <InfoBox type="info" message={message} />}
          <div>
            {selectLabel && (
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 5 }}>
                {selectLabel}
              </label>
            )}
            <select
              value={answers[ek] || ''}
              onChange={e => setExtra(ek, e.target.value)}
              style={{
                border: '1px solid #DDD', borderRadius: 4,
                padding: '7px 10px', fontSize: 12, fontFamily: 'inherit',
              }}
            >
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
            const body = encodeURIComponent(
              `안녕하세요.\n\n퇴소 처리 중인 협력사 인원의 PC 반출 퀵서비스를 신청합니다.\n\n인원: ${name} (${company})\n\n감사합니다.`
            );
            window.open(`mailto:${cond.emailTo}?subject=${subject}&body=${body}`);
            setExtra(sentKey, true);
          }
        };
        return (
          <>
            {message && <InfoBox type="info" message={message} />}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={handleEmailClick}
                style={{
                  padding: '8px 20px', borderRadius: 6,
                  background: sent ? '#27AE60' : '#3498DB', color: 'white',
                  border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                }}
              >
                {sent ? '✓ 발송 완료' : (buttonLabel || '실행하기')}
              </button>
              {sent && <span style={{ fontSize: 11, color: '#27AE60', fontWeight: 600 }}>이메일 클라이언트가 열렸습니다.</span>}
            </div>
          </>
        );
      })()}
    </div>
  );
};

// Person selection grid
const PersonGrid = ({ persons, selected, onSelect }) => {
  if (!persons.length) {
    return (
      <div style={{ color: '#999', fontSize: 13, padding: '16px 0' }}>
        인원 정보를 불러오는 중...
      </div>
    );
  }
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))',
      gap: 10, marginTop: 4,
    }}>
      {persons.map(p => {
        const isSel = selected?.id === p.id;
        return (
          <div
            key={p.id}
            onClick={() => onSelect(p)}
            style={{
              border: `2px solid ${isSel ? '#2C3E50' : '#EEEEEE'}`,
              borderRadius: 8, padding: '12px 14px', cursor: 'pointer',
              background: isSel ? '#F0F4F8' : '#FAFAFA',
              transition: 'all 0.15s',
            }}
          >
            <div style={{ fontSize: 10, color: '#999', marginBottom: 2, fontFamily: 'monospace' }}>
              {p.id}
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#2C3E50' }}>{p.name}</div>
            <div style={{ fontSize: 11, color: '#666', marginTop: 2 }}>{p.company}</div>
            {isSel && (
              <div style={{ fontSize: 11, color: '#27AE60', fontWeight: 700, marginTop: 6 }}>
                ✓ 선택됨
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Renders the interactive content area for each step type
const StepContent = ({ step, answer, answers, onAnswer, onExtra, onPersonSelect, persons }) => {
  if (step.type === 'person_select') {
    return (
      <PersonGrid
        persons={persons}
        selected={answer}
        onSelect={(p) => { onAnswer(p); onPersonSelect(); }}
      />
    );
  }

  if (step.type === 'yes_no') {
    const cond = step.conditional?.[answer];
    return (
      <>
        {step.note && (
          <div style={{ fontSize: 11, color: '#888', marginBottom: 10, fontStyle: 'italic' }}>
            ※ {step.note}
          </div>
        )}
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
            <label style={{
              display: 'block', fontSize: 12, fontWeight: 600,
              color: '#555', marginBottom: 6,
            }}>
              {step.inputLabel}
            </label>
            <input
              type="text"
              value={answers[ek] || ''}
              onChange={e => onExtra(ek, e.target.value)}
              placeholder={step.inputPlaceholder || ''}
              style={{
                width: '100%', boxSizing: 'border-box',
                border: '1px solid #DDD', borderRadius: 4,
                padding: '9px 12px', fontSize: 13,
              }}
            />
          </div>
        )}
        <div>
          <button
            onClick={() => onAnswer('submitted')}
            style={{
              padding: '10px 28px', borderRadius: 6,
              background: '#2C3E50', color: 'white',
              border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            {step.submitLabel || '제출하기'}
          </button>
          {step.submitNote && (
            <div style={{ fontSize: 11, color: '#999', marginTop: 6 }}>
              {step.submitNote}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
};

// ── Completion screen ──────────────────────────────────────────────────────────

const CompletionScreen = ({ title, stepCount, onReset }) => (
  <div style={{
    background: '#FFFFFF', border: '1px solid #EEEEEE', borderRadius: 8,
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
    textAlign: 'center', padding: '56px 32px',
  }}>
    <div style={{ fontSize: 52, marginBottom: 16 }}>🎉</div>
    <div style={{ fontSize: 20, fontWeight: 800, color: '#2C3E50', marginBottom: 8 }}>
      {title} 완료!
    </div>
    <div style={{ fontSize: 13, color: '#666', marginBottom: 28 }}>
      {stepCount}개 항목을 모두 완료했습니다.
    </div>
    <button
      onClick={onReset}
      style={{
        padding: '10px 28px', borderRadius: 6, background: '#2C3E50',
        color: 'white', border: 'none', fontSize: 13, fontWeight: 700, cursor: 'pointer',
      }}
    >
      새로 시작하기
    </button>
  </div>
);

// ── Main CardFlow ──────────────────────────────────────────────────────────────

/**
 * Generic card-style step flow.
 * Props:
 *   title         : string
 *   icon          : string (emoji)
 *   steps         : array of step configs (see OffboardingFlow / LaptopReplaceFlow)
 *   initialPerson : person object (optional, pre-selects person and skips to step 2)
 */
const CardFlow = ({ title, icon, steps, initialPerson }) => {
  const storageKey = `cardflow_${title}`;

  const [persons, setPersons] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey))?.currentIdx || 0; }
    catch { return 0; }
  });
  const [answers, setAnswers] = useState(() => {
    try { return JSON.parse(localStorage.getItem(storageKey))?.answers || {}; }
    catch { return {}; }
  });
  const [showAll, setShowAll] = useState(false);
  const [done, setDone] = useState(false);
  const [expandedInList, setExpandedInList] = useState(steps[0]?.id || null);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    personApi.getAll()
      .then(res => setPersons(res.data.persons || []))
      .catch(() => {});
  }, []);

  // Pre-select person if provided from outside (e.g. list click)
  useEffect(() => {
    if (initialPerson) {
      setAnswers(prev => ({ ...prev, person: initialPerson }));
      setCurrentIdx(1);
      setExpandedInList(steps[1]?.id || null);
      setDone(false);
    }
  }, [initialPerson, steps]);

  // 자동 저장
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify({ answers, currentIdx }));
  }, [answers, currentIdx, storageKey]);

  // 완료 시 저장 데이터 삭제
  useEffect(() => {
    if (done) localStorage.removeItem(storageKey);
  }, [done, storageKey]);

  const setAnswer = useCallback((stepId, val) => {
    setAnswers(prev => ({ ...prev, [stepId]: val }));
  }, []);

  const setExtra = useCallback((key, val) => {
    setAnswers(prev => ({ ...prev, [key]: val }));
  }, []);

  const goTo = (idx) => {
    if (idx >= 0 && idx < steps.length) setCurrentIdx(idx);
  };
  const goNext = () => {
    if (currentIdx < steps.length - 1) setCurrentIdx(i => i + 1);
    else setDone(true);
  };
  const goPrev = () => {
    if (currentIdx > 0) setCurrentIdx(i => i - 1);
  };

  const completedCount = steps.filter(s => answers[s.id] !== undefined).length;
  const isLastStep = currentIdx === steps.length - 1;

  const handleReset = () => {
    localStorage.removeItem(storageKey);
    setDone(false);
    setAnswers({});
    setCurrentIdx(0);
    setExpandedInList(steps[0]?.id || null);
  };

  const handleManualSave = () => {
    localStorage.setItem(storageKey, JSON.stringify({ answers, currentIdx }));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  if (done) {
    return <CompletionScreen title={title} stepCount={steps.length} onReset={handleReset} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* ── Flow header ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 16px',
        background: '#2C3E50', borderRadius: 6, color: 'white',
      }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{icon} {title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <label style={{
            display: 'flex', alignItems: 'center', gap: 7,
            cursor: 'pointer', fontSize: 12, color: 'rgba(255,255,255,0.8)',
            userSelect: 'none',
          }}>
            <input
              type="checkbox"
              checked={showAll}
              onChange={e => {
                setShowAll(e.target.checked);
                if (e.target.checked) setExpandedInList(steps[currentIdx]?.id || null);
              }}
              style={{ width: 14, height: 14, accentColor: '#3498DB', cursor: 'pointer' }}
            />
            여러 질문 한 화면에 보기
          </label>
          <button
            onClick={handleManualSave}
            style={{
              padding: '4px 12px', borderRadius: 4, fontSize: 11, fontWeight: 600,
              background: savedToast ? '#27AE60' : 'rgba(255,255,255,0.15)',
              color: 'white', border: '1px solid rgba(255,255,255,0.3)',
              cursor: 'pointer', transition: 'background 0.2s',
            }}
          >
            {savedToast ? '✓ 저장됨' : '임시 저장'}
          </button>
        </div>
      </div>

      {/* ── Progress summary ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 16px',
        background: '#FFFFFF', border: '1px solid #EEEEEE',
        borderRadius: 6, boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
      }}>
        <div style={{ fontSize: 12, color: '#666', whiteSpace: 'nowrap', minWidth: 60 }}>
          <span style={{ fontWeight: 800, color: '#27AE60', fontSize: 14 }}>{completedCount}</span>
          <span style={{ color: '#999' }}> / {steps.length} 완료</span>
        </div>
        {/* Progress dots */}
        <div style={{ display: 'flex', gap: 5, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {steps.map((s, i) => {
            const isComp = answers[s.id] !== undefined;
            const isCurr = !showAll && i === currentIdx;
            return (
              <div
                key={s.id}
                onClick={() => !showAll && goTo(i)}
                title={`${i + 1}. ${s.title}`}
                style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: isComp ? '#27AE60' : isCurr ? '#3498DB' : '#DDDDDD',
                  cursor: showAll ? 'default' : 'pointer',
                  transition: 'all 0.2s', flexShrink: 0,
                  border: isCurr ? '2px solid #2980B9' : 'none',
                  boxSizing: 'border-box',
                }}
              />
            );
          })}
        </div>
        {!showAll && (
          <div style={{ fontSize: 12, fontWeight: 700, color: '#555', whiteSpace: 'nowrap' }}>
            {currentIdx + 1} / {steps.length}
          </div>
        )}
        {showAll && (
          <div style={{ fontSize: 12, fontWeight: 700, color: '#555', whiteSpace: 'nowrap' }}>
            전체 보기
          </div>
        )}
      </div>

      {/* ── Single card mode ── */}
      {!showAll && (() => {
        const step = steps[currentIdx];
        const answer = answers[step.id];
        return (
          <div style={{
            background: '#FFFFFF', border: '1px solid #EEEEEE',
            borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            overflow: 'hidden',
          }}>
            {/* Step header */}
            <div style={{
              padding: '14px 20px',
              background: '#F8FAFF', borderBottom: '1px solid #EEEEEE',
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                background: answer !== undefined ? '#27AE60' : '#2C3E50',
                color: 'white', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 12, fontWeight: 700,
              }}>
                {answer !== undefined ? '✓' : currentIdx + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#2C3E50' }}>
                  {step.title}
                </div>
              </div>
              {answer !== undefined && (
                <span style={{
                  fontSize: 11, fontWeight: 700, color: '#27AE60',
                  background: '#EAFAF1', border: '1px solid #A9DFBF',
                  padding: '2px 10px', borderRadius: 20,
                }}>
                  ✓ 완료
                </span>
              )}
            </div>

            {/* Step body */}
            <div style={{ padding: '24px 28px 20px' }}>
              <div style={{
                fontSize: 15, fontWeight: 600, color: '#2C3E50',
                marginBottom: 18, lineHeight: 1.55,
              }}>
                {step.question}
              </div>
              <StepContent
                step={step}
                answer={answer}
                answers={answers}
                onAnswer={(val) => setAnswer(step.id, val)}
                onExtra={setExtra}
                onPersonSelect={goNext}
                persons={persons}
              />
            </div>

            {/* Navigation footer */}
            <div style={{
              padding: '14px 20px',
              borderTop: '1px solid #EEEEEE',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: '#FAFAFA',
            }}>
              <button
                onClick={goPrev}
                disabled={currentIdx === 0}
                style={{
                  padding: '8px 18px', borderRadius: 6, fontSize: 13, fontWeight: 600,
                  border: '1px solid #DDDDDD',
                  cursor: currentIdx === 0 ? 'not-allowed' : 'pointer',
                  background: currentIdx === 0 ? '#F5F5F5' : '#FFFFFF',
                  color: currentIdx === 0 ? '#BBBBBB' : '#555555',
                }}
              >
                ← 이전
              </button>

              <span style={{ fontSize: 12, color: '#AAAAAA', fontWeight: 500 }}>
                {currentIdx + 1} / {steps.length}
              </span>

              {isLastStep ? (
                <button
                  onClick={() => setDone(true)}
                  style={{
                    padding: '8px 22px', borderRadius: 6, fontSize: 13, fontWeight: 700,
                    border: 'none', cursor: 'pointer',
                    background: '#27AE60', color: 'white',
                  }}
                >
                  ✓ 완료
                </button>
              ) : (
                <button
                  onClick={goNext}
                  style={{
                    padding: '8px 18px', borderRadius: 6, fontSize: 13, fontWeight: 600,
                    border: '1px solid #DDDDDD', cursor: 'pointer',
                    background: '#FFFFFF', color: '#555555',
                  }}
                >
                  다음 →
                </button>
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
              <div
                key={step.id}
                style={{
                  background: '#FFFFFF', border: '1px solid #EEEEEE',
                  borderRadius: 6, boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                  overflow: 'hidden',
                }}
              >
                {/* Accordion header */}
                <div
                  onClick={() => setExpandedInList(isExpanded ? null : step.id)}
                  style={{
                    padding: '12px 16px',
                    display: 'flex', alignItems: 'center', gap: 10,
                    cursor: 'pointer', backgroundColor: '#2C3E50',
                    userSelect: 'none',
                  }}
                >
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                    background: isDone ? '#27AE60' : 'rgba(255,255,255,0.15)',
                    color: 'white', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 11, fontWeight: 700,
                    border: isDone ? 'none' : '1px solid rgba(255,255,255,0.3)',
                  }}>
                    {isDone ? '✓' : idx + 1}
                  </div>
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 700, color: '#FFFFFF' }}>
                    {step.title}
                  </div>
                  {isDone && (
                    <span style={{
                      fontSize: 11, fontWeight: 700, color: '#2ECC71',
                      marginRight: 6,
                    }}>
                      완료
                    </span>
                  )}
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10 }}>
                    {isExpanded ? '▲' : '▼'}
                  </div>
                </div>

                {/* Accordion body */}
                {isExpanded && (
                  <div style={{ padding: '18px 20px' }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600, color: '#2C3E50',
                      marginBottom: 14, lineHeight: 1.5,
                    }}>
                      {step.question}
                    </div>
                    <StepContent
                      step={step}
                      answer={answer}
                      answers={answers}
                      onAnswer={(val) => setAnswer(step.id, val)}
                      onExtra={setExtra}
                      onPersonSelect={() => {}}
                      persons={persons}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* Completion button in list mode */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              onClick={() => setDone(true)}
              style={{
                padding: '10px 28px', borderRadius: 6, fontSize: 13, fontWeight: 700,
                border: 'none', cursor: 'pointer', background: '#27AE60', color: 'white',
              }}
            >
              ✓ 모든 절차 완료
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CardFlow;
