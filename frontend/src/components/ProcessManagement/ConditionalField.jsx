import React from 'react';

/**
 * Renders a single conditional field based on its type.
 */
const ConditionalField = ({ field, value, onChange }) => {
  const { id, label, type, options, required, option_descriptions } = field;

  const handleChange = (newVal) => {
    onChange(id, newVal);
  };

  if (type === 'yes_no') {
    return (
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>
          {label}{required && <span style={{ color: '#E74C3C' }}> *</span>}
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          {['yes', 'no'].map(v => (
            <button
              key={v}
              onClick={() => handleChange(v)}
              style={{
                padding: '4px 12px',
                borderRadius: 4,
                border: '1px solid',
                borderColor: value === v ? (v === 'yes' ? '#27AE60' : '#E74C3C') : '#ddd',
                background: value === v ? (v === 'yes' ? '#27AE60' : '#E74C3C') : 'white',
                color: value === v ? 'white' : '#666',
                fontSize: 12,
                cursor: 'pointer',
                fontWeight: value === v ? 600 : 400,
              }}
            >
              {v === 'yes' ? '예' : '아니오'}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'select') {
    const selectedDesc = option_descriptions?.[value];
    return (
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>
          {label}{required && <span style={{ color: '#E74C3C' }}> *</span>}
        </label>
        <select
          value={value || ''}
          onChange={e => handleChange(e.target.value)}
          style={{ width: '100%', border: '1px solid #ddd', borderRadius: 4, padding: '6px 8px', fontSize: 12, fontFamily: 'inherit' }}
        >
          <option value="">선택하세요</option>
          {(options || []).map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {selectedDesc && (
          <div style={{
            marginTop: 6,
            padding: '6px 10px',
            background: '#f0f7ff',
            border: '1px solid #c8dffa',
            borderRadius: 4,
            fontSize: 11,
            color: '#1F4E78',
            lineHeight: 1.5,
          }}>
            ℹ️ {selectedDesc}
          </div>
        )}
      </div>
    );
  }

  if (type === 'multiselect') {
    const selected = Array.isArray(value) ? value : [];
    const toggle = (opt) => {
      const next = selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt];
      handleChange(next);
    };
    return (
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>
          {label}{required && <span style={{ color: '#E74C3C' }}> *</span>}
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(options || []).map(opt => {
            const isSelected = selected.includes(opt);
            return (
              <button
                key={opt}
                onClick={() => toggle(opt)}
                style={{
                  padding: '3px 10px',
                  borderRadius: 12,
                  border: '1px solid',
                  borderColor: isSelected ? '#1F4E78' : '#ddd',
                  background: isSelected ? '#1F4E78' : 'white',
                  color: isSelected ? 'white' : '#666',
                  fontSize: 11,
                  cursor: 'pointer',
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
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>
          {label}{required && <span style={{ color: '#E74C3C' }}> *</span>}
        </label>
        <input
          type="date"
          value={value || ''}
          onChange={e => handleChange(e.target.value)}
          style={{ border: '1px solid #ddd', borderRadius: 4, padding: '6px 8px', fontSize: 12, fontFamily: 'inherit' }}
        />
      </div>
    );
  }

  if (type === 'number') {
    return (
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>
          {label}{required && <span style={{ color: '#E74C3C' }}> *</span>}
        </label>
        <input
          type="number"
          value={value || ''}
          onChange={e => handleChange(e.target.value)}
          style={{ width: 100, border: '1px solid #ddd', borderRadius: 4, padding: '6px 8px', fontSize: 12 }}
        />
      </div>
    );
  }

  if (type === 'url') {
    return (
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>
          {label}{required && <span style={{ color: '#E74C3C' }}> *</span>}
        </label>
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type="url"
            value={value || ''}
            onChange={e => handleChange(e.target.value)}
            placeholder="https://"
            style={{ flex: 1, border: '1px solid #ddd', borderRadius: 4, padding: '6px 8px', fontSize: 12 }}
          />
          {value && (
            <a href={value} target="_blank" rel="noopener noreferrer" style={{ padding: '6px 10px', background: '#f0f0f0', borderRadius: 4, fontSize: 12, textDecoration: 'none', color: '#555' }}>
              열기
            </a>
          )}
        </div>
      </div>
    );
  }

  // Default: text
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#555', marginBottom: 4 }}>
        {label}{required && <span style={{ color: '#E74C3C' }}> *</span>}
      </label>
      <input
        type="text"
        value={value || ''}
        onChange={e => handleChange(e.target.value)}
        style={{ width: '100%', border: '1px solid #ddd', borderRadius: 4, padding: '6px 8px', fontSize: 12 }}
      />
    </div>
  );
};

export default ConditionalField;
