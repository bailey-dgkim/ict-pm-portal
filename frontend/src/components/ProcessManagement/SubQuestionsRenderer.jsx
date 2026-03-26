import React from 'react';

/**
 * Recursive sub-question renderer for items with sub_questions (e.g. C01_06, C01_07).
 * Supports types: 'yes_no' (with conditional when_yes_items) and 'checklist'.
 */
const SubQuestion = ({ sq, conditional, onChange, depth = 0 }) => {
  const val = conditional[sq.id];
  const indent = depth * 16;

  if (sq.type === 'yes_no') {
    return (
      <div style={{ marginBottom: 12, marginLeft: indent }}>
        <div style={{
          fontSize: 12,
          color: '#333',
          marginBottom: 6,
          fontWeight: depth === 0 ? 600 : 400,
          lineHeight: 1.4,
        }}>
          {sq.question}
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
          {['yes', 'no'].map(v => (
            <button
              key={v}
              onClick={() => onChange(sq.id, v)}
              style={{
                padding: '4px 16px',
                borderRadius: 4,
                border: '1px solid',
                borderColor: val === v ? (v === 'yes' ? '#27AE60' : '#E74C3C') : '#ddd',
                background: val === v ? (v === 'yes' ? '#27AE60' : '#E74C3C') : 'white',
                color: val === v ? 'white' : '#666',
                fontSize: 12,
                cursor: 'pointer',
                fontWeight: val === v ? 600 : 400,
              }}
            >
              {v === 'yes' ? '예' : '아니오'}
            </button>
          ))}
        </div>
        {val === 'yes' && sq.when_yes_items && sq.when_yes_items.map(child => (
          <SubQuestion
            key={child.id}
            sq={child}
            conditional={conditional}
            onChange={onChange}
            depth={depth + 1}
          />
        ))}
      </div>
    );
  }

  if (sq.type === 'checklist') {
    return (
      <div style={{ marginBottom: 12, marginLeft: indent }}>
        <div style={{
          fontSize: 12,
          color: '#333',
          marginBottom: 8,
          fontWeight: depth === 0 ? 600 : 400,
          lineHeight: 1.4,
        }}>
          {sq.question}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {(sq.items || []).map(item => {
            const key = `${sq.id}_${item.id}`;
            const checked = !!conditional[key];
            return (
              <label
                key={item.id}
                style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, color: '#444' }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={e => onChange(key, e.target.checked)}
                  style={{ width: 14, height: 14, cursor: 'pointer', accentColor: '#1F4E78' }}
                />
                {item.label}
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
};

const SubQuestionsRenderer = ({ subQuestions, conditional, onChange }) => {
  return (
    <div style={{
      background: '#f8faff',
      border: '1px solid #c8dffa',
      borderRadius: 6,
      padding: 12,
      marginBottom: 12,
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#1F4E78', marginBottom: 10 }}>
        ▸ 세부 확인 사항
      </div>
      {subQuestions.map(sq => (
        <SubQuestion
          key={sq.id}
          sq={sq}
          conditional={conditional}
          onChange={onChange}
        />
      ))}
    </div>
  );
};

export default SubQuestionsRenderer;
