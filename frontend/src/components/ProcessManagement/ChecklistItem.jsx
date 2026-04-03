import React, { useState, useRef, useCallback, useEffect } from 'react';
import ConditionalField from './ConditionalField';
import SubQuestionsRenderer from './SubQuestionsRenderer';

const FONT = "'Inter', -apple-system, sans-serif";

const AlertBox = ({ type, children }) => {
  const cfg = {
    warning: { bg: 'rgba(168,120,10,0.08)',   border: '#A8780A', color: '#7A5500', icon: '⚠' },
    error:   { bg: 'rgba(196,75,61,0.08)',    border: '#C44B3D', color: '#9A2A1C', icon: '!' },
    info:    { bg: 'rgba(74,125,181,0.08)',   border: '#4A7DB5', color: '#2A5888', icon: 'ℹ' },
    success: { bg: 'rgba(61,139,110,0.08)',   border: '#3D8B6E', color: '#1E5E47', icon: '✓' },
  }[type] || { bg: '#F2EEE9', border: '#DDD8D0', color: '#7A7470', icon: '·' };

  return (
    <div style={{
      background: cfg.bg,
      borderLeft: `3px solid ${cfg.border}`,
      borderRadius: '0 6px 6px 0',
      padding: '10px 12px',
      fontSize: 12, color: cfg.color, lineHeight: 1.55,
      fontFamily: FONT,
    }}>
      {cfg.icon} {children}
    </div>
  );
};

const ChecklistItem = ({ item, answer = {}, onAnswerChange, expanded, onToggle, onAnswered }) => {
  const [localAnswer, setLocalAnswer] = useState(answer);
  const saveTimer = useRef(null);
  const advanceTimer = useRef(null);

  useEffect(() => {
    setLocalAnswer(answer);
  }, [answer]);

  const triggerSave = useCallback((updatedAnswer) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      onAnswerChange(item.id, updatedAnswer);
    }, 500);
  }, [item.id, onAnswerChange]);

  const handleMain = (val) => {
    const updated = { ...localAnswer, main: val };
    setLocalAnswer(updated);
    triggerSave(updated);
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(() => onAnswered(item.id), 300);
  };

  const handleConditional = (fieldId, val) => {
    const updated = {
      ...localAnswer,
      conditional: { ...(localAnswer.conditional || {}), [fieldId]: val },
    };
    setLocalAnswer(updated);
    triggerSave(updated);
  };

  const mainVal = localAnswer?.main;
  const isAnswered = mainVal === 'yes' || mainVal === 'no';
  const isRequiredUnanswered = item.is_required && !isAnswered;
  const noIsPositive = item.no_is_positive === true;
  const isPositiveAnswer = isAnswered && (noIsPositive ? mainVal === 'no' : mainVal === 'yes');

  const hasWhenYesContent = (item.when_yes && item.when_yes.length > 0) || item.when_yes_message;
  const hasSubQuestions = item.sub_questions && item.sub_questions.length > 0;

  // Left accent border color
  const accentColor = isPositiveAnswer
    ? '#3D8B6E'
    : isAnswered
      ? (noIsPositive ? '#A8780A' : '#C44B3D')
      : isRequiredUnanswered
        ? '#A8780A'
        : '#DDD8D0';

  // Status badge
  const statusBadge = (() => {
    if (isAnswered) {
      if (isPositiveAnswer) {
        return { bg: 'rgba(61,139,110,0.1)', border: 'rgba(61,139,110,0.35)', color: '#1E5E47', text: `✓ ${mainVal === 'yes' ? 'Y' : 'N'}` };
      }
      if (noIsPositive) {
        return { bg: 'rgba(168,120,10,0.1)', border: 'rgba(168,120,10,0.35)', color: '#7A5500', text: 'Y' };
      }
      return { bg: 'rgba(196,75,61,0.1)', border: 'rgba(196,75,61,0.35)', color: '#9A2A1C', text: 'N' };
    }
    if (isRequiredUnanswered) {
      return { bg: 'rgba(168,120,10,0.1)', border: 'rgba(168,120,10,0.35)', color: '#7A5500', text: '필수' };
    }
    return null;
  })();

  // Order badge
  const orderBadge = (() => {
    if (isPositiveAnswer)     return { bg: 'rgba(61,139,110,0.12)',  color: '#1E5E47', border: 'rgba(61,139,110,0.3)',  label: '✓' };
    if (isAnswered)           return { bg: 'rgba(196,75,61,0.1)',    color: '#9A2A1C', border: 'rgba(196,75,61,0.25)',  label: item.order };
    if (isRequiredUnanswered) return { bg: 'rgba(168,120,10,0.1)',   color: '#7A5500', border: 'rgba(168,120,10,0.25)', label: item.order };
    return { bg: '#F2EEE9', color: '#7A7470', border: '#DDD8D0', label: item.order };
  })();

  return (
    <div style={{
      borderTop: '1px solid #DDD8D0',
      borderRight: '1px solid #DDD8D0',
      borderBottom: '1px solid #DDD8D0',
      borderLeft: `3px solid ${accentColor}`,
      borderRadius: 8,
      background: '#F2EEE9',
      marginBottom: 10,
      overflow: 'hidden',
      fontFamily: FONT,
      boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
    }}>
      {/* ── HEADER ── */}
      <div
        onClick={onToggle}
        style={{
          padding: '11px 16px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          userSelect: 'none',
          background: '#F2EEE9',
          borderBottom: expanded ? '1px solid #DDD8D0' : 'none',
        }}
      >
        <div style={{
          width: 24, height: 24, borderRadius: '50%',
          background: orderBadge.bg,
          color: orderBadge.color,
          border: `1px solid ${orderBadge.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, fontWeight: 700, flexShrink: 0,
        }}>
          {orderBadge.label}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontWeight: 600, fontSize: 13, color: '#111009',
            lineHeight: 1.35, display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {item.title}
            {item.is_required && (
              <span style={{ color: '#C44B3D', fontSize: 10, fontWeight: 400 }}>필수</span>
            )}
          </div>
          {(item.tool || item.owner) && (
            <div style={{ fontSize: 10, color: '#7A7470', marginTop: 2 }}>
              {item.tool && `🔧 ${item.tool}`}
              {item.tool && item.owner && ' · '}
              {item.owner && `👤 ${item.owner}`}
              {item.collaborator && ` · 협업: ${item.collaborator}`}
            </div>
          )}
        </div>

        {statusBadge && (
          <span style={{
            padding: '2px 8px', borderRadius: 20,
            border: `1px solid ${statusBadge.border}`,
            background: statusBadge.bg,
            color: statusBadge.color,
            fontSize: 11, fontWeight: 700,
            flexShrink: 0, whiteSpace: 'nowrap',
          }}>
            {statusBadge.text}
          </span>
        )}

        <div style={{ color: '#C8C2BA', fontSize: 11, flexShrink: 0 }}>
          {expanded ? '▲' : '▼'}
        </div>
      </div>

      {/* ── BODY ── */}
      {expanded && (
        <div style={{ padding: '16px 20px 20px', background: '#FDFCFA' }}>

          {item.question && (
            <div style={{
              fontSize: 13, color: '#3D3935',
              lineHeight: 1.65, marginBottom: 16,
              paddingBottom: 14, borderBottom: '1px solid #DDD8D0',
            }}>
              {item.question}
            </div>
          )}

          {/* Actions */}
          {item.actions && item.actions.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              {item.actions.map(action => (
                action.url ? (
                  <a
                    key={action.id}
                    href={action.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      height: 30, padding: '0 14px',
                      borderRadius: 6, border: '1px solid rgba(74,125,181,0.4)',
                      background: 'rgba(74,125,181,0.08)', color: '#2A5888',
                      fontSize: 12, fontWeight: 600,
                      textDecoration: 'none', cursor: 'pointer', fontFamily: FONT,
                    }}
                  >
                    🔗 {action.label}
                  </a>
                ) : (
                  <span
                    key={action.id}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      height: 30, padding: '0 14px',
                      borderRadius: 6, border: '1px solid #DDD8D0',
                      background: '#F2EEE9', color: '#7A7470',
                      fontSize: 12, fontWeight: 600, fontFamily: FONT,
                    }}
                  >
                    🔗 {action.label}
                  </span>
                )
              ))}
            </div>
          )}

          {/* investment_review_checklist */}
          {item.investment_review_checklist && (() => {
            const irc = item.investment_review_checklist;
            const sections = [
              { key: '심의_대상',    label: '심의 대상',    color: '#9A2A1C', bg: 'rgba(196,75,61,0.08)',  border: 'rgba(196,75,61,0.2)' },
              { key: '서면심의_대상', label: '서면심의 대상', color: '#7A5500', bg: 'rgba(168,120,10,0.08)', border: 'rgba(168,120,10,0.2)' },
              { key: '심의_미대상',  label: '심의 미대상',   color: '#1E5E47', bg: 'rgba(61,139,110,0.08)', border: 'rgba(61,139,110,0.2)' },
            ];
            return (
              <div style={{ border: '1px solid #DDD8D0', borderRadius: 8, overflow: 'hidden', marginBottom: 16, fontSize: 12 }}>
                {sections.map(({ key, label, color, bg, border }) =>
                  irc[key] ? (
                    <div key={key}>
                      <div style={{ background: bg, color, fontWeight: 700, padding: '6px 12px', fontSize: 11, borderBottom: `1px solid ${border}` }}>
                        {label}
                      </div>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                          {irc[key].map((row, idx) => (
                            <tr key={row.id} style={{ borderBottom: idx < irc[key].length - 1 ? '1px solid #F2EEE9' : 'none' }}>
                              <td style={{ padding: '6px 12px', color: '#3D3935', lineHeight: 1.5 }}>{row.label}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null
                )}
                {irc['전사심의_기준'] && (
                  <div style={{ background: '#F2EEE9', borderTop: '1px solid #DDD8D0', padding: '6px 12px', color: '#7A7470', fontSize: 11 }}>
                    <strong style={{ color: '#3D3935' }}>전사심의 기준</strong>{'  '}
                    {Object.entries(irc['전사심의_기준']).map(([company, criterion]) => (
                      <span key={company} style={{ marginRight: 12 }}>{company}: {criterion}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Sub-questions */}
          {hasSubQuestions && (
            <div style={{ marginBottom: 14 }}>
              <SubQuestionsRenderer
                subQuestions={item.sub_questions}
                conditional={localAnswer?.conditional || {}}
                onChange={handleConditional}
              />
            </div>
          )}

          {/* Y / N Buttons */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            {[
              { val: 'yes', label: '예 (Y)' },
              { val: 'no',  label: '아니오 (N)' },
            ].map(({ val, label }) => {
              const isSelected = mainVal === val;
              const isYes = val === 'yes';
              const selColor  = isYes ? (noIsPositive ? '#9A2A1C' : '#1E5E47') : (noIsPositive ? '#1E5E47' : '#9A2A1C');
              const selBorder = isYes ? (noIsPositive ? 'rgba(196,75,61,0.4)' : 'rgba(61,139,110,0.4)') : (noIsPositive ? 'rgba(61,139,110,0.4)' : 'rgba(196,75,61,0.4)');
              const selBg     = isYes ? (noIsPositive ? 'rgba(196,75,61,0.08)' : 'rgba(61,139,110,0.08)') : (noIsPositive ? 'rgba(61,139,110,0.08)' : 'rgba(196,75,61,0.08)');

              return (
                <button
                  key={val}
                  onClick={() => handleMain(val)}
                  style={{
                    height: 32, padding: '0 16px', borderRadius: 6,
                    border: `1px solid ${isSelected ? selBorder : '#DDD8D0'}`,
                    background: isSelected ? selBg : '#F2EEE9',
                    color: isSelected ? selColor : '#3D3935',
                    fontWeight: isSelected ? 700 : 400,
                    fontSize: 13, cursor: 'pointer',
                    transition: 'all 150ms ease-out', fontFamily: FONT,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* when_yes_message */}
          {mainVal === 'yes' && item.when_yes_message && (
            <div style={{ marginBottom: 12 }}>
              <AlertBox type="info">{item.when_yes_message}</AlertBox>
            </div>
          )}

          {/* Conditional fields */}
          {mainVal === 'yes' && hasWhenYesContent && item.when_yes && item.when_yes.length > 0 && (
            <div style={{
              background: '#F2EEE9', border: '1px solid #DDD8D0',
              borderRadius: 8, padding: '12px 16px', marginBottom: 12,
            }}>
              <div style={{
                fontSize: 10, fontWeight: 700, color: '#7A7470',
                marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid #DDD8D0',
                textTransform: 'uppercase', letterSpacing: 0.5,
              }}>
                추가 정보 입력
              </div>
              {item.when_yes.map(field => (
                <ConditionalField
                  key={field.id}
                  field={field}
                  value={localAnswer?.conditional?.[field.id]}
                  onChange={handleConditional}
                />
              ))}
            </div>
          )}

          {/* when_no message */}
          {mainVal === 'no' && item.when_no && (
            <div style={{ marginBottom: 12 }}>
              <AlertBox type={noIsPositive ? 'success' : 'warning'}>{item.when_no}</AlertBox>
            </div>
          )}

          {/* Required unanswered */}
          {isRequiredUnanswered && (
            <AlertBox type="warning">이 항목은 필수입니다. 위에서 예 / 아니오를 선택해 주세요.</AlertBox>
          )}
        </div>
      )}
    </div>
  );
};

export default ChecklistItem;
