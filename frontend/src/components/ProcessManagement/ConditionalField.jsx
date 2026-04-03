import React from 'react';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

const labelStyle = {
  display: 'block', fontSize: 11, fontWeight: 600,
  color: '#57606A', marginBottom: 5, fontFamily: FONT,
};
const inputBase = {
  border: '1px solid #D0D7DE', borderRadius: 6,
  padding: '6px 9px', fontSize: 12,
  fontFamily: FONT, color: '#24292F',
  outline: 'none', background: '#FFFFFF',
};

/**
 * Renders a single conditional field based on its type.
 */
const ConditionalField = ({ field, value, onChange }) => {
  const { id, label, type, options, required, option_descriptions } = field;
  const handleChange = (newVal) => onChange(id, newVal);

  if (type === 'yes_no') {
    return (
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {label}{required && <span style={{ color: '#D1242F' }}> *</span>}
        </label>
        <div style={{ display: 'flex', gap: 6 }}>
          {['yes', 'no'].map(v => {
            const isSelected = value === v;
            const selColor = v === 'yes' ? '#1A7F37' : '#D1242F';
            const selBorder = v === 'yes' ? '#82E0A8' : '#FFABA8';
            const selBg = v === 'yes' ? '#DAFBE1' : '#FFEBE6';
            return (
              <button
                key={v}
                onClick={() => handleChange(v)}
                style={{
                  padding: '0 14px', height: 30,
                  borderRadius: 6,
                  border: `1px solid ${isSelected ? selBorder : '#D0D7DE'}`,
                  background: isSelected ? selBg : '#F2EEE9',
                  color: isSelected ? selColor : '#24292F',
                  fontSize: 12, cursor: 'pointer',
                  fontWeight: isSelected ? 600 : 400,
                  transition: 'all 0.15s', fontFamily: FONT,
                }}
              >
                {v === 'yes' ? '예' : '아니오'}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === 'select') {
    const selectedDesc = option_descriptions?.[value];
    return (
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {label}{required && <span style={{ color: '#D1242F' }}> *</span>}
        </label>
        <select
          value={value || ''}
          onChange={e => handleChange(e.target.value)}
          style={{ ...inputBase, width: '100%' }}
        >
          <option value="">선택하세요</option>
          {(options || []).map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {selectedDesc && (
          <div style={{
            marginTop: 6, padding: '8px 10px',
            background: '#DBEAFE',
            borderLeft: '3px solid #0969DA',
            borderRadius: '0 4px 4px 0',
            fontSize: 11, color: '#0550AE', lineHeight: 1.55,
            fontFamily: FONT,
          }}>
            ℹ {selectedDesc}
          </div>
        )}
      </div>
    );
  }

  if (type === 'multiselect') {
    const selected = Array.isArray(value) ? value : [];
    const toggle = (opt) => {
      const next = selected.includes(opt)
        ? selected.filter(s => s !== opt)
        : [...selected, opt];
      handleChange(next);
    };
    return (
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {label}{required && <span style={{ color: '#D1242F' }}> *</span>}
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(options || []).map(opt => {
            const isSelected = selected.includes(opt);
            return (
              <button
                key={opt}
                onClick={() => toggle(opt)}
                style={{
                  padding: '4px 12px', borderRadius: 20,
                  border: `1px solid ${isSelected ? '#0969DA' : '#D0D7DE'}`,
                  background: isSelected ? '#DBEAFE' : '#F2EEE9',
                  color: isSelected ? '#0969DA' : '#24292F',
                  fontSize: 11, cursor: 'pointer',
                  fontWeight: isSelected ? 600 : 400,
                  transition: 'all 0.15s', fontFamily: FONT,
                }}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === 'date') {
    return (
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {label}{required && <span style={{ color: '#D1242F' }}> *</span>}
        </label>
        <input
          type="date"
          value={value || ''}
          onChange={e => handleChange(e.target.value)}
          style={{ ...inputBase }}
        />
      </div>
    );
  }

  if (type === 'number') {
    return (
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {label}{required && <span style={{ color: '#D1242F' }}> *</span>}
        </label>
        <input
          type="number"
          value={value || ''}
          onChange={e => handleChange(e.target.value)}
          style={{ ...inputBase, width: 120 }}
        />
      </div>
    );
  }

  if (type === 'url') {
    return (
      <div style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {label}{required && <span style={{ color: '#D1242F' }}> *</span>}
        </label>
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type="url"
            value={value || ''}
            onChange={e => handleChange(e.target.value)}
            placeholder="https://"
            style={{ ...inputBase, flex: 1 }}
          />
          {value && (
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '0 12px', height: 32,
                border: '1px solid #D0D7DE', borderRadius: 6,
                fontSize: 12, textDecoration: 'none', color: '#24292F',
                background: '#F6F8FA',
                display: 'flex', alignItems: 'center',
                fontFamily: FONT,
              }}
            >
              열기
            </a>
          )}
        </div>
      </div>
    );
  }

  // Default: text
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={labelStyle}>
        {label}{required && <span style={{ color: '#D1242F' }}> *</span>}
      </label>
      <input
        type="text"
        value={value || ''}
        onChange={e => handleChange(e.target.value)}
        style={{ ...inputBase, width: '100%', boxSizing: 'border-box' }}
      />
    </div>
  );
};

export default ConditionalField;
