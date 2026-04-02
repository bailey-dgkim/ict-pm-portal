import React, { useState, useRef, useCallback, useEffect } from 'react';
import ConditionalField from './ConditionalField';
import SubQuestionsRenderer from './SubQuestionsRenderer';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

const AlertBox = ({ type, children }) => {
  const cfg = {
    warning: { bg: '#FFF8C5', border: '#D4A72C', color: '#7D4E00', icon: '⚠' },
    error:   { bg: '#FFEBE6', border: '#D1242F', color: '#82071D', icon: '!' },
    info:    { bg: '#DBEAFE', border: '#0969DA', color: '#0550AE', icon: 'ℹ' },
    success: { bg: '#DAFBE1', border: '#1A7F37', color: '#0F5132', icon: '✓' },
  }[type] || { bg: '#F6F8FA', border: '#D0D7DE', color: '#57606A', icon: '·' };

  return (
    <div style={{
      background: cfg.bg,
      borderLeft: `3px solid ${cfg.border}`,
      borderRadius: '0 4px 4px 0',
      padding: '10px 12px',
      fontSize: 12, color: cfg.color, lineHeight: 1.55,
      fontFamily: FONT,
    }}>
      {cfg.icon} {children}
    </div>
  );
};

/**
 * Single checklist item — accordion controlled by parent via expanded/onToggle.
 */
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
    ? '#1A7F37'
    : isAnswered
      ? (noIsPositive ? '#D4A72C' : '#D1242F')
      : isRequiredUnanswered
        ? '#FB8500'
        : '#D0D7DE';

  // Status badge (Jira style)
  const statusBadge = (() => {
    if (isAnswered) {
      if (isPositiveAnswer) {
        return { bg: '#DAFBE1', border: '#82E0A8', color: '#1A7F37', text: `✓ ${mainVal === 'yes' ? 'Y' : 'N'}` };
      }
      if (noIsPositive) {
        return { bg: '#FFF8C5', border: '#D4A72C', color: '#7D4E00', text: 'Y' };
      }
      return { bg: '#FFEBE6', border: '#FFABA8', color: '#D1242F', text: 'N' };
    }
    if (isRequiredUnanswered) {
      return { bg: '#FFF8C5', border: '#D4A72C', color: '#7D4E00', text: '필수' };
    }
    return null;
  })();

  // Order badge styling
  const orderBadge = (() => {
    if (isPositiveAnswer) return { bg: '#DAFBE1', color: '#1A7F37', border: '#82E0A8', label: '✓' };
    if (isAnswered) return { bg: '#FFEBE6', color: '#D1242F', border: '#FFABA8', label: item.order };
    if (isRequiredUnanswered) return { bg: '#FFF8C5', color: '#7D4E00', border: '#D4A72C', label: item.order };
    return { bg: '#F6F8FA', color: '#57606A', border: '#D0D7DE', label: item.order };
  })();

  return (
    <div style={{
      borderTop: '1px solid #D0D7DE',
      borderRight: '1px solid #D0D7DE',
      borderBottom: '1px solid #D0D7DE',
      borderLeft: `3px solid ${accentColor}`,
      borderRadius: 6,
      background: '#FFFFFF',
      marginBottom: 10,
      overflow: 'hidden',
      fontFamily: FONT,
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
          background: '#FFFFFF',
          borderBottom: expanded ? '1px solid #D0D7DE' : 'none',
        }}
      >
        {/* Order badge */}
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

        {/* Title + metadata */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontWeight: 600, fontSize: 13, color: '#24292F',
            lineHeight: 1.35, display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {item.title}
            {item.is_required && (
              <span style={{ color: '#D1242F', fontSize: 10, fontWeight: 400 }}>필수</span>
            )}
          </div>
          {(item.tool || item.owner) && (
            <div style={{ fontSize: 10, color: '#6E7681', marginTop: 2 }}>
              {item.tool && `🔧 ${item.tool}`}
              {item.tool && item.owner && ' · '}
              {item.owner && `👤 ${item.owner}`}
              {item.collaborator && ` · 협업: ${item.collaborator}`}
            </div>
          )}
        </div>

        {/* Status badge */}
        {statusBadge && (
          <span style={{
            padding: '2px 8px', borderRadius: 20,
            border: `1px solid ${statusBadge.border}`,
            background: statusBadge.bg,
            color: statusBadge.color,
            fontSize: 11, fontWeight: 600,
            flexShrink: 0, whiteSpace: 'nowrap',
          }}>
            {statusBadge.text}
          </span>
        )}

        {/* Expand chevron */}
        <div style={{ color: '#6E7681', fontSize: 11, flexShrink: 0 }}>
          {expanded ? '▲' : '▼'}
        </div>
      </div>

      {/* ── BODY ── */}
      {expanded && (
        <div style={{ padding: '16px 20px 20px' }}>

          {/* Question / description */}
          {item.question && (
            <div style={{
              fontSize: 13, color: '#57606A',
              lineHeight: 1.65, marginBottom: 16,
              paddingBottom: 14, borderBottom: '1px solid #D0D7DE',
            }}>
              {item.question}
            </div>
          )}

          {/* Actions (e.g. C01_10 개발규모 산정 링크 버튼) */}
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
                      borderRadius: 6, border: '1px solid #0969DA',
                      background: '#EFF6FF', color: '#0969DA',
                      fontSize: 12, fontWeight: 600,
                      textDecoration: 'none', cursor: 'pointer',
                      fontFamily: FONT,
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
                      borderRadius: 6, border: '1px solid #D0D7DE',
                      background: '#F6F8FA', color: '#57606A',
                      fontSize: 12, fontWeight: 600,
                      fontFamily: FONT,
                    }}
                  >
                    🔗 {action.label}
                  </span>
                )
              ))}
            </div>
          )}

          {/* investment_review_checklist (C01_12 ICT 투자심의 조건 표) */}
          {item.investment_review_checklist && (() => {
            const irc = item.investment_review_checklist;
            const sections = [
              { key: '심의_대상',   label: '심의 대상',    color: '#D1242F', bg: '#FFEBE6' },
              { key: '서면심의_대상', label: '서면심의 대상', color: '#CF6C00', bg: '#FFF8C5' },
              { key: '심의_미대상', label: '심의 미대상',   color: '#1A7F37', bg: '#DAFBE1' },
            ];
            return (
              <div style={{
                border: '1px solid #D0D7DE', borderRadius: 6,
                overflow: 'hidden', marginBottom: 16, fontSize: 12,
              }}>
                {sections.map(({ key, label, color, bg }) =>
                  irc[key] ? (
                    <div key={key}>
                      <div style={{
                        background: bg, color, fontWeight: 700,
                        padding: '6px 12px', fontSize: 11,
                        borderBottom: '1px solid #D0D7DE',
                      }}>
                        {label}
                      </div>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <tbody>
                          {irc[key].map((row, idx) => (
                            <tr
                              key={row.id}
                              style={{ borderBottom: idx < irc[key].length - 1 ? '1px solid #F0F2F4' : 'none' }}
                            >
                              <td style={{
                                padding: '6px 12px', color: '#24292F', lineHeight: 1.5,
                              }}>
                                {row.label}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null
                )}
                {irc['전사심의_기준'] && (
                  <div style={{
                    background: '#F6F8FA', borderTop: '1px solid #D0D7DE',
                    padding: '6px 12px', color: '#57606A', fontSize: 11,
                  }}>
                    <strong>전사심의 기준</strong>{'  '}
                    {Object.entries(irc['전사심의_기준']).map(([company, criterion]) => (
                      <span key={company} style={{ marginRight: 12 }}>
                        {company}: {criterion}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Sub-questions (always before Y/N) */}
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
              { val: 'no', label: '아니오 (N)' },
            ].map(({ val, label }) => {
              const isSelected = mainVal === val;
              const isYes = val === 'yes';
              const selColor = isYes
                ? (noIsPositive ? '#D1242F' : '#1A7F37')
                : (noIsPositive ? '#1A7F37' : '#D1242F');
              const selBorder = isYes
                ? (noIsPositive ? '#FFABA8' : '#82E0A8')
                : (noIsPositive ? '#82E0A8' : '#FFABA8');
              const selBg = isYes
                ? (noIsPositive ? '#FFEBE6' : '#DAFBE1')
                : (noIsPositive ? '#DAFBE1' : '#FFEBE6');

              return (
                <button
                  key={val}
                  onClick={() => handleMain(val)}
                  style={{
                    height: 32, padding: '0 16px',
                    borderRadius: 6,
                    border: `1px solid ${isSelected ? selBorder : '#D0D7DE'}`,
                    background: isSelected ? selBg : '#FFFFFF',
                    color: isSelected ? selColor : '#24292F',
                    fontWeight: isSelected ? 600 : 400,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 150ms ease-out',
                    fontFamily: FONT,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* when_yes_message (info only) */}
          {mainVal === 'yes' && item.when_yes_message && (
            <div style={{ marginBottom: 12 }}>
              <AlertBox type="info">{item.when_yes_message}</AlertBox>
            </div>
          )}

          {/* Conditional fields (when_yes with input) */}
          {mainVal === 'yes' && hasWhenYesContent && item.when_yes && item.when_yes.length > 0 && (
            <div style={{
              background: '#F6F8FA', border: '1px solid #D0D7DE',
              borderRadius: 6, padding: '12px 16px', marginBottom: 12,
            }}>
              <div style={{
                fontSize: 10, fontWeight: 600, color: '#57606A',
                marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid #D0D7DE',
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
              <AlertBox type={noIsPositive ? 'success' : 'warning'}>
                {item.when_no}
              </AlertBox>
            </div>
          )}

          {/* Required & unanswered warning */}
          {isRequiredUnanswered && (
            <AlertBox type="warning">
              이 항목은 필수입니다. 위에서 예 / 아니오를 선택해 주세요.
            </AlertBox>
          )}
        </div>
      )}
    </div>
  );
};

export default ChecklistItem;
