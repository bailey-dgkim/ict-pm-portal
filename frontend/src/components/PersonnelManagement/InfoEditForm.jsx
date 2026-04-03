import React from 'react';

const ACCESS_AREAS = [
  '정문', '후문', '1층 로비', '2층', '3층', '4층', '5층',
  '서버실', '연구동', '생산동', '창고', '기타',
];

const Field = ({ label, required, error, children }) => (
  <div className="mb-3">
    <label className={`form-label ${required ? 'required' : ''}`}>{label}</label>
    {children}
    {error && <p style={{ color: '#C44B3D', fontSize: 11, marginTop: 2 }}>{error}</p>}
  </div>
);

const InfoEditForm = ({ fields = [], values = {}, onChange, errors = {}, disabled = false }) => {
  const handleChange = (key, value) => {
    if (onChange) onChange(key, value);
  };

  const toggleArea = (area) => {
    const current = values['access_areas'] || [];
    const next = current.includes(area)
      ? current.filter(a => a !== area)
      : [...current, area];
    handleChange('access_areas', next);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
      {fields.map((field) => {
        const { key, label, type = 'text', required = false, options, placeholder, span } = field;
        const val = values[key] ?? '';
        const err = errors[key];

        const wrapClass = span === 2 ? 'md:col-span-2' : '';

        if (type === 'section') {
          return (
            <div key={key} className="md:col-span-2 mt-2 mb-1">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1, height: 1, backgroundColor: '#DDD8D0' }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#3D3935', whiteSpace: 'nowrap', letterSpacing: '0.05em' }}>
                  {label}
                </span>
                <div style={{ flex: 1, height: 1, backgroundColor: '#DDD8D0' }} />
              </div>
            </div>
          );
        }

        if (type === 'areas') {
          return (
            <div key={key} className="mb-3 md:col-span-2">
              <label className={`form-label ${required ? 'required' : ''}`}>{label}</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {ACCESS_AREAS.map(area => {
                  const checked = (values['access_areas'] || []).includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => !disabled && toggleArea(area)}
                      disabled={disabled}
                      style={{
                        padding: '4px 12px', fontSize: 12, borderRadius: 20,
                        border: '1px solid',
                        backgroundColor: checked ? '#111009' : '#F2EEE9',
                        borderColor: checked ? '#111009' : '#DDD8D0',
                        color: checked ? 'white' : '#7A7470',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        transition: 'all 0.15s',
                        fontFamily: 'inherit',
                      }}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
              {err && <p style={{ color: '#C44B3D', fontSize: 11, marginTop: 2 }}>{err}</p>}
            </div>
          );
        }

        if (type === 'checkbox') {
          return (
            <div key={key} className={`mb-3 ${wrapClass}`}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 16 }}>
                <input
                  type="checkbox"
                  checked={!!val}
                  onChange={e => !disabled && handleChange(key, e.target.checked)}
                  disabled={disabled}
                  style={{ width: 16, height: 16, accentColor: '#111009' }}
                />
                <span style={{ fontSize: 13, color: required ? '#1A1716' : '#7A7470', fontWeight: required ? 600 : 400 }}>
                  {label}
                  {required && <span style={{ color: '#C44B3D', marginLeft: 4 }}>*</span>}
                </span>
              </label>
              {err && <p style={{ color: '#C44B3D', fontSize: 11, marginTop: 2 }}>{err}</p>}
            </div>
          );
        }

        if (type === 'select') {
          return (
            <div key={key} className={`mb-3 ${wrapClass}`}>
              <Field label={label} required={required} error={err}>
                <select
                  className="form-input"
                  value={val}
                  onChange={e => !disabled && handleChange(key, e.target.value)}
                  disabled={disabled}
                >
                  <option value="">선택</option>
                  {(options || []).map(opt => (
                    <option key={opt.value ?? opt} value={opt.value ?? opt}>
                      {opt.label ?? opt}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          );
        }

        if (type === 'textarea') {
          return (
            <div key={key} className="mb-3 md:col-span-2">
              <Field label={label} required={required} error={err}>
                <textarea
                  className="form-input"
                  rows={3}
                  value={val}
                  onChange={e => !disabled && handleChange(key, e.target.value)}
                  placeholder={placeholder}
                  disabled={disabled}
                />
              </Field>
            </div>
          );
        }

        if (type === 'fixed') {
          return (
            <div key={key} className={`mb-3 ${wrapClass}`}>
              <Field label={label} required={false} error={undefined}>
                <input
                  className="form-input"
                  value={val || (options && options[0]) || ''}
                  disabled
                  readOnly
                  style={{ background: '#EDE8E2', color: '#9B938C' }}
                />
              </Field>
            </div>
          );
        }

        return (
          <div key={key} className={`mb-3 ${wrapClass}`}>
            <Field label={label} required={required} error={err}>
              <input
                type={type === 'date' ? 'date' : type === 'email' ? 'email' : 'text'}
                className="form-input"
                value={val}
                onChange={e => !disabled && handleChange(key, e.target.value)}
                placeholder={placeholder}
                disabled={disabled}
              />
            </Field>
          </div>
        );
      })}
    </div>
  );
};

export default InfoEditForm;
