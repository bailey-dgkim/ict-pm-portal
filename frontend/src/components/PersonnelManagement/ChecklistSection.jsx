import React from 'react';

/**
 * 체크리스트 컴포넌트.
 * Props:
 *   items: Array<{ key, label, description? }>
 *   values: { [key]: boolean }
 *   onChange: (key, value) => void
 *   title?: string
 *   requiredAll?: boolean  - 모두 체크해야 다음 가능
 */
const ChecklistSection = ({
  items = [],
  values = {},
  onChange,
  title = '체크리스트',
  requiredAll = true,
}) => {
  const allChecked = items.every(item => values[item.key]);
  const checkedCount = items.filter(item => values[item.key]).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-gray-700">{title}</h3>
        <span className="text-xs text-gray-500">
          {checkedCount} / {items.length}
          {requiredAll && (
            <span className={`ml-2 font-bold ${allChecked ? 'text-green-600' : 'text-orange-500'}`}>
              {allChecked ? '✅ 완료' : '⚠️ 미완료'}
            </span>
          )}
        </span>
      </div>

      {/* 진행 바 */}
      <div className="h-1.5 bg-gray-100 rounded-full mb-3 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${(checkedCount / items.length) * 100}%`,
            backgroundColor: allChecked ? '#2ECC71' : '#4A90E2',
          }}
        />
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => {
          const checked = !!values[item.key];
          return (
            <label
              key={item.key}
              className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-all select-none ${
                checked
                  ? 'bg-green-50 border-green-300'
                  : 'bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={e => onChange && onChange(item.key, e.target.checked)}
                className="mt-0.5 shrink-0"
                style={{ width: 16, height: 16, accentColor: '#1F4E78' }}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{
                      backgroundColor: checked ? '#2ECC71' : '#DDE3EC',
                      color: checked ? 'white' : '#888',
                    }}
                  >
                    {checked ? '✓' : idx + 1}
                  </span>
                  <span
                    className={`text-sm font-bold ${checked ? 'text-green-700 line-through' : 'text-gray-700'}`}
                  >
                    {item.label}
                  </span>
                </div>
                {item.description && (
                  <p className="text-xs text-gray-400 mt-0.5 ml-7">{item.description}</p>
                )}
              </div>
              {checked && (
                <span className="badge badge-green shrink-0">완료</span>
              )}
            </label>
          );
        })}
      </div>

      {requiredAll && !allChecked && (
        <div className="mt-3 text-xs text-orange-600 bg-orange-50 border border-orange-200 rounded p-2">
          ⚠️ 모든 항목을 체크해야 다음 단계로 진행할 수 있습니다.
        </div>
      )}
    </div>
  );
};

export default ChecklistSection;
