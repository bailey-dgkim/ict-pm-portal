import React from 'react';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

/**
 * Recursive sub-question renderer for items with sub_questions.
 * Supports types: 'yes_no' and 'checklist'.
 */
const SubQuestion = ({ sq, conditional, onChange, depth = 0 }) => {
  const val = conditional[sq.id];
  const indent = depth * 16;

  if (sq.type === 'yes_no') {
    return (
      <div style={{ marginBottom: 12, marginLeft: indent }}>
        <div style={{
          fontSize: 12, color: '#24292F',
          marginBottom: 8,
          fontWeight: depth === 0 ? 600 : 400,
          lineHeight: 1.5,
        }}>
          {sq.question}
        </div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
          {['yes', 'no'].map(v => {
            const isSelected = val === v;
            const selColor = v === 'yes' ? '#1A7F37' : '#D1242F';
            const selBorder = v === 'yes' ? '#82E0A8' : '#FFABA8';
            const selBg = v === 'yes' ? '#DAFBE1' : '#FFEBE6';
            return (
              <button
                key={v}
                onClick={() => onChange(sq.id, v)}
                style={{
                  padding: '0 14px', height: 28,
                  borderRadius: 6,
                  border: `1px solid ${isSelected ? selBorder : '#D0D7DE'}`,
                  background: isSelected ? selBg : '#FFFFFF',
                  color: isSelected ? selColor : '#24292F',
                  fontSize: 12, cursor: 'pointer',
                  fontWeight: isSelected ? 600 : 400,
                  transition: 'all 0.15s',
                  fontFamily: FONT,
                }}
              >
                {v === 'yes' ? '예' : '아니오'}
              </button>
            );
          })}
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
          fontSize: 12, color: '#24292F', marginBottom: 8,
          fontWeight: depth === 0 ? 600 : 400, lineHeight: 1.5,
        }}>
          {sq.question}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {(sq.items || []).map(item => {
            const key = `${sq.id}_${item.id}`;
            const checked = !!conditional[key];
            return (
              <label
                key={item.id}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 9,
                  cursor: 'pointer', fontSize: 12, color: '#24292F',
                  lineHeight: 1.5,
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={e => onChange(key, e.target.checked)}
                  style={{
                    width: 14, height: 14, cursor: 'pointer',
                    accentColor: '#0969DA', marginTop: 2, flexShrink: 0,
                  }}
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
      background: '#F6F8FA', border: '1px solid #D0D7DE',
      borderRadius: 6, padding: '12px 14px',
      fontFamily: FONT,
    }}>
      <div style={{
        fontSize: 10, fontWeight: 600, color: '#57606A',
        marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid #D0D7DE',
        textTransform: 'uppercase', letterSpacing: 0.5,
      }}>
        세부 확인 사항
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
