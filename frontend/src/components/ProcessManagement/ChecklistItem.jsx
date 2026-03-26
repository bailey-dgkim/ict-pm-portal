import React, { useState, useRef, useCallback, useEffect } from 'react';
import ConditionalField from './ConditionalField';
import SubQuestionsRenderer from './SubQuestionsRenderer';

/**
 * Single checklist item — accordion controlled by parent via expanded/onToggle.
 * Props:
 *   item         : checklist item from API
 *   answer       : { main, conditional } or {}
 *   onAnswerChange: (itemId, newAnswer) => void
 *   expanded     : boolean (controlled by parent)
 *   onToggle     : () => void (header click)
 *   onAnswered   : (itemId) => void (called after Y/N selection to advance to next)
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
    // Auto-advance: brief delay so color change is visible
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

  // Border color: for no_is_positive items (e.g. C01_02), "no" = green, "yes" = orange
  let borderLeftColor = '#e8eaf0';
  if (noIsPositive) {
    if (mainVal === 'no') borderLeftColor = '#27AE60';
    else if (mainVal === 'yes') borderLeftColor = '#F39C12';
    else if (isRequiredUnanswered) borderLeftColor = '#F39C12';
  } else {
    if (mainVal === 'yes') borderLeftColor = '#27AE60';
    else if (mainVal === 'no') borderLeftColor = '#E74C3C';
    else if (isRequiredUnanswered) borderLeftColor = '#F39C12';
  }

  const hasWhenYesContent = (item.when_yes && item.when_yes.length > 0) || item.when_yes_message;
  const hasSubQuestions = item.sub_questions && item.sub_questions.length > 0;

  return (
    <div style={{
      border: '1px solid #e8eaf0',
      borderLeft: `4px solid ${borderLeftColor}`,
      borderRadius: 6,
      background: 'white',
      marginBottom: 6,
    }}>
      {/* Header */}
      <div
        onClick={onToggle}
        style={{
          padding: '10px 14px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          userSelect: 'none',
        }}
      >
        {/* Order badge */}
        <div style={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: isAnswered ? '#1F4E78' : '#f0f0f0',
          color: isAnswered ? 'white' : '#999',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 10,
          fontWeight: 700,
          flexShrink: 0,
        }}>
          {isAnswered ? '✓' : item.order}
        </div>

        {/* Title */}
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 13, color: '#1a1a2e' }}>
            {item.title}
            {item.is_required && <span style={{ color: '#E74C3C', marginLeft: 4, fontSize: 11 }}>*</span>}
          </div>
          {(item.tool || item.owner) && (
            <div style={{ fontSize: 10, color: '#aaa', marginTop: 1 }}>
              {item.tool && `🔧 ${item.tool}`}
              {item.tool && item.owner && ' · '}
              {item.owner && `👤 ${item.owner}`}
              {item.collaborator && ` · 협업: ${item.collaborator}`}
            </div>
          )}
        </div>

        {/* Answer status badge */}
        <div style={{ flexShrink: 0 }}>
          {isAnswered && !noIsPositive && mainVal === 'yes' && <span className="badge badge-green">Y</span>}
          {isAnswered && !noIsPositive && mainVal === 'no' && <span className="badge badge-red">N</span>}
          {isAnswered && noIsPositive && mainVal === 'no' && <span className="badge badge-green">N</span>}
          {isAnswered && noIsPositive && mainVal === 'yes' && <span className="badge badge-yellow">Y</span>}
          {!mainVal && isRequiredUnanswered && <span className="badge badge-yellow">필수</span>}
        </div>

        {/* Expand arrow */}
        <div style={{ color: '#ccc', fontSize: 12, flexShrink: 0 }}>
          {expanded ? '▲' : '▼'}
        </div>
      </div>

      {/* Body */}
      {expanded && (
        <div style={{ padding: '0 14px 14px', borderTop: '1px solid #f5f5f5' }}>
          {/* Question */}
          <div style={{ fontSize: 12, color: '#555', padding: '10px 0 12px', lineHeight: 1.5 }}>
            {item.question}
          </div>

          {/* Sub-questions (always visible when expanded, before Y/N) */}
          {hasSubQuestions && (
            <SubQuestionsRenderer
              subQuestions={item.sub_questions}
              conditional={localAnswer?.conditional || {}}
              onChange={handleConditional}
            />
          )}

          {/* Y/N Buttons */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button
              onClick={() => handleMain('yes')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: 6,
                border: '1px solid',
                borderColor: mainVal === 'yes' ? (noIsPositive ? '#F39C12' : '#27AE60') : '#ddd',
                background: mainVal === 'yes' ? (noIsPositive ? '#F39C12' : '#27AE60') : 'white',
                color: mainVal === 'yes' ? 'white' : '#555',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              ✅ 예 (Y)
            </button>
            <button
              onClick={() => handleMain('no')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: 6,
                border: '1px solid',
                borderColor: mainVal === 'no' ? (noIsPositive ? '#27AE60' : '#E74C3C') : '#ddd',
                background: mainVal === 'no' ? (noIsPositive ? '#27AE60' : '#E74C3C') : 'white',
                color: mainVal === 'no' ? 'white' : '#555',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              {noIsPositive ? '✅' : '❌'} 아니오 (N)
            </button>
          </div>

          {/* when_yes_message (informational, no input) */}
          {mainVal === 'yes' && item.when_yes_message && (
            <div style={{
              background: '#f8fffe',
              border: '1px solid #d4edda',
              borderRadius: 6,
              padding: 10,
              marginBottom: 10,
              fontSize: 12,
              color: '#27AE60',
              lineHeight: 1.5,
            }}>
              ℹ️ {item.when_yes_message}
            </div>
          )}

          {/* Conditional fields (when_yes with input fields) */}
          {mainVal === 'yes' && hasWhenYesContent && item.when_yes && item.when_yes.length > 0 && (
            <div style={{ background: '#f8fffe', border: '1px solid #d4edda', borderRadius: 6, padding: 12, marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#27AE60', marginBottom: 8 }}>
                ▸ 추가 정보 입력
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
            <div style={{
              background: noIsPositive ? '#f8fffe' : '#fff8f0',
              border: `1px solid ${noIsPositive ? '#d4edda' : '#ffd699'}`,
              borderRadius: 6,
              padding: 10,
              marginBottom: 10,
              fontSize: 12,
              color: noIsPositive ? '#27AE60' : '#856404',
              lineHeight: 1.5,
            }}>
              {noIsPositive ? 'ℹ️' : '⚠️'} {item.when_no}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChecklistItem;
