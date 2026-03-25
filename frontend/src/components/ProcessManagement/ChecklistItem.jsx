import React, { useState, useRef, useCallback, useEffect } from 'react';
import ConditionalField from './ConditionalField';

/**
 * Single checklist item with expand/collapse, yes/no answer, conditional fields, notes.
 * Props:
 *   item: checklist item object from API
 *   answer: { main, notes, conditional } or undefined
 *   onAnswerChange: (itemId, newAnswer) => void (debounced auto-save by parent)
 */
const ChecklistItem = ({ item, answer = {}, onAnswerChange }) => {
  const [expanded, setExpanded] = useState(false);
  const [localAnswer, setLocalAnswer] = useState(answer);
  const saveTimer = useRef(null);

  // Sync if parent answer changes (e.g. initial load)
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
    if (!expanded) setExpanded(true);
  };

  const handleNotes = (val) => {
    const updated = { ...localAnswer, notes: val };
    setLocalAnswer(updated);
    triggerSave(updated);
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

  // Border color
  let borderLeftColor = '#e8eaf0';
  if (mainVal === 'yes') borderLeftColor = '#27AE60';
  else if (mainVal === 'no') borderLeftColor = '#E74C3C';
  else if (isRequiredUnanswered) borderLeftColor = '#F39C12';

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
        onClick={() => setExpanded(prev => !prev)}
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

        {/* Answer status */}
        <div style={{ flexShrink: 0 }}>
          {mainVal === 'yes' && <span className="badge badge-green">Y</span>}
          {mainVal === 'no' && <span className="badge badge-red">N</span>}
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

          {/* Y/N Buttons */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button
              onClick={() => handleMain('yes')}
              style={{
                flex: 1,
                padding: '8px',
                borderRadius: 6,
                border: '1px solid',
                borderColor: mainVal === 'yes' ? '#27AE60' : '#ddd',
                background: mainVal === 'yes' ? '#27AE60' : 'white',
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
                borderColor: mainVal === 'no' ? '#E74C3C' : '#ddd',
                background: mainVal === 'no' ? '#E74C3C' : 'white',
                color: mainVal === 'no' ? 'white' : '#555',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              ❌ 아니오 (N)
            </button>
          </div>

          {/* Conditional fields (when_yes) */}
          {mainVal === 'yes' && item.when_yes && item.when_yes.length > 0 && (
            <div style={{ background: '#f8fffe', border: '1px solid #d4edda', borderRadius: 6, padding: 12, marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#27AE60', marginBottom: 8 }}>
                ▸ 추가 정보 입력 (선택/필수)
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

          {/* Warning (when_no) */}
          {mainVal === 'no' && item.when_no && (
            <div style={{ background: '#fff8f0', border: '1px solid #ffd699', borderRadius: 6, padding: 10, marginBottom: 10, fontSize: 12, color: '#856404' }}>
              ⚠️ {item.when_no}
            </div>
          )}

          {/* Notes */}
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#999', marginBottom: 4 }}>
              메모 (선택)
            </label>
            <textarea
              value={localAnswer?.notes || ''}
              onChange={e => handleNotes(e.target.value)}
              rows={2}
              placeholder="비고 또는 메모를 입력하세요..."
              style={{
                width: '100%',
                border: '1px solid #eee',
                borderRadius: 4,
                padding: '6px 8px',
                fontSize: 12,
                fontFamily: 'inherit',
                resize: 'vertical',
                outline: 'none',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChecklistItem;
