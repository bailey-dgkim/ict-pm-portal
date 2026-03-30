import React from 'react';

/**
 * 범용 정보 입력/수정 폼.
 * Props:
 *   fields: Array<{ key, label, type, required, options, placeholder }>
 *   values: { [key]: value }
 *   onChange: (key, value) => void
 *   errors: { [key]: errorMessage }
 *   disabled?: boolean
 */

const ACCESS_AREAS = [
  '정문', '후문', '1층 로비', '2층', '3층', '4층', '5층',
  '서버실', '연구동', '생산동', '창고', '기타',
];

const Field = ({ label, required, error, children }) => (
  <div className="mb-3">
    <label className={`form-label ${required ? 'required' : ''}`}>{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-0.5">{error}</p>}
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
                <div style={{ flex: 1, height: 1, backgroundColor: '#C8D3E0' }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: '#1F4E78', whiteSpace: 'nowrap', letterSpacing: '0.05em' }}>
                  {label}
                </span>
                <div style={{ flex: 1, height: 1, backgroundColor: '#C8D3E0' }} />
              </div>
            </div>
          );
        }

        if (type === 'areas') {
          return (
            <div key={key} className={`mb-3 md:col-span-2`}>
              <label className={`form-label ${required ? 'required' : ''}`}>{label}</label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {ACCESS_AREAS.map(area => {
                  const checked = (values['access_areas'] || []).includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => !disabled && toggleArea(area)}
                      disabled={disabled}
                      className="px-2.5 py-1 text-xs rounded-full border transition-colors"
                      style={{
                        backgroundColor: checked ? '#1F4E78' : 'white',
                        borderColor: checked ? '#1F4E78' : '#C8D3E0',
                        color: checked ? 'white' : '#555',
                      }}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
              {err && <p className="text-red-500 text-xs mt-0.5">{err}</p>}
            </div>
          );
        }

        if (type === 'checkbox') {
          return (
            <div key={key} className={`mb-3 ${wrapClass}`}>
              <label className="flex items-center gap-2 cursor-pointer mt-4">
                <input
                  type="checkbox"
                  checked={!!val}
                  onChange={e => !disabled && handleChange(key, e.target.checked)}
                  disabled={disabled}
                  style={{ width: 16, height: 16, accentColor: '#1F4E78' }}
                />
                <span className={`text-sm ${required ? 'font-bold text-gray-700' : 'text-gray-600'}`}>
                  {label}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </span>
              </label>
              {err && <p className="text-red-500 text-xs mt-0.5">{err}</p>}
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
            <div key={key} className={`mb-3 md:col-span-2`}>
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
                  className="form-input bg-gray-100"
                  value={val || (options && options[0]) || ''}
                  disabled
                  readOnly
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
