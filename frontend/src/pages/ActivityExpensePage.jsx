import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { activityExpenseApi } from '../api/activityExpenseApi';

const FONT = "'Inter', -apple-system, sans-serif";
const MONTHLY_BUDGET = 120_000;

const META_DEFAULTS = {
  department: '판매시스템PM팀',
  department_code: '101YKLA',
  manager: '김정기',
  employee_id: '6427338',
};

const BLANK_ITEM = {
  purpose: '식사', expense_type: '식사', attendees: '',
  date: '', card_number: '4025-9610-8116-7500',
  approval_number: '', location: '', amount: '', memo: '',
};

const fmt = (n) => Number(n).toLocaleString();
const currentYearMonth = () => new Date().toISOString().slice(0, 7);

// ── 서브 컴포넌트 ──────────────────────────────────────────────────────────────

const ReadonlyField = ({ label, value }) => (
  <div>
    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#7A7470', marginBottom: 4 }}>
      {label}
    </label>
    <input
      className="form-input"
      value={value}
      readOnly
      style={{ background: '#F2EEE9', color: '#7A7470', cursor: 'not-allowed' }}
    />
  </div>
);

const Field = ({ label, required, children }) => (
  <div>
    <label className={`form-label${required ? ' required' : ''}`}>{label}</label>
    {children}
  </div>
);

// ── 사용현황 탭 ───────────────────────────────────────────────────────────────

const SummaryTab = () => {
  const [month, setMonth] = useState(currentYearMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async (m) => {
    setLoading(true);
    try { setData(await activityExpenseApi.getSummary(m)); }
    catch { setData(null); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(month); }, [month, load]);

  const projects = data ? Object.keys(data.summary) : [];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#3D3935' }}>기준 월</label>
        <input type="month" className="form-input" value={month}
          onChange={e => setMonth(e.target.value)} style={{ width: 160 }} />
      </div>

      {loading && <div style={{ color: '#7A7470', fontSize: 13 }}>불러오는 중...</div>}

      {!loading && projects.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#7A7470', fontSize: 13 }}>
          {month} 실적이 없습니다.
        </div>
      )}

      {!loading && projects.map(proj => {
        const used = data.summary[proj];
        const pct = Math.min(100, Math.round((used / MONTHLY_BUDGET) * 100));
        const remaining = MONTHLY_BUDGET - used;
        const over = used > MONTHLY_BUDGET;
        const barColor = over ? '#C44B3D' : pct >= 80 ? '#A8780A' : '#3D8B6E';

        return (
          <div key={proj} style={{
            background: '#F2EEE9',
            border: '1px solid #DDD8D0',
            borderRadius: 12, padding: '18px 22px', marginBottom: 12,
            boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#111009', marginBottom: 12 }}>{proj}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
              {[
                { label: '월 예산', val: `${fmt(MONTHLY_BUDGET)}원`, color: '#7A7470' },
                { label: '사용', val: `${fmt(used)}원`, color: over ? '#C44B3D' : '#A8780A' },
                { label: '잔여', val: over ? `초과 ${fmt(used - MONTHLY_BUDGET)}원` : `${fmt(remaining)}원`, color: over ? '#C44B3D' : '#3D8B6E' },
              ].map(({ label, val, color }) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#7A7470', marginBottom: 3 }}>{label}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color }}>{val}</div>
                </div>
              ))}
            </div>
            <div style={{ background: '#EDE8E2', borderRadius: 4, height: 6, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', borderRadius: 4, background: barColor, transition: 'width 0.4s' }} />
            </div>
            <div style={{ fontSize: 11, color: '#7A7470', marginTop: 5, textAlign: 'right' }}>{pct}% 사용</div>
          </div>
        );
      })}
    </div>
  );
};

// ── 실적입력 탭 ───────────────────────────────────────────────────────────────

const InputTab = () => {
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [draft, setDraft] = useState(BLANK_ITEM);
  const [draftErrors, setDraftErrors] = useState({});
  const [pendingItems, setPendingItems] = useState([]);
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const [emailModal, setEmailModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastSubmitReq, setLastSubmitReq] = useState(null);
  const [smtpError, setSmtpError] = useState('');
  const [budgetAlert, setBudgetAlert] = useState('');
  const [monthlySummary, setMonthlySummary] = useState({});

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  useEffect(() => {
    axios.get('/api/projects').then(res => {
      const list = res.data.projects || [];
      setProjects(list);
      if (list.length > 0) setProjectName(list[0].name);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    activityExpenseApi.getSummary(currentYearMonth()).then(res => {
      setMonthlySummary(res.summary || {});
    }).catch(() => {});
  }, [saving]);

  const setDraftField = (key, value) => setDraft(d => ({ ...d, [key]: value }));

  const validateDraft = () => {
    const errs = {};
    if (!draft.attendees.trim())       errs.attendees       = '필수 입력입니다.';
    if (!draft.date)                   errs.date            = '필수 입력입니다.';
    if (!draft.approval_number.trim()) errs.approval_number = '필수 입력입니다.';
    if (!draft.location.trim())        errs.location        = '필수 입력입니다.';
    if (!draft.amount || Number(draft.amount) <= 0) errs.amount = '0보다 큰 금액을 입력하세요.';
    setDraftErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddItem = () => {
    if (!validateDraft()) return;
    setPendingItems(prev => [...prev, { ...draft, amount: Number(draft.amount) }]);
    setDraft(BLANK_ITEM); setDraftErrors({});
  };

  const handleRemoveItem = (idx) => setPendingItems(prev => prev.filter((_, i) => i !== idx));

  const pendingTotal = pendingItems.reduce((s, i) => s + i.amount, 0);
  const currentUsed = monthlySummary[projectName] || 0;
  const remaining = MONTHLY_BUDGET - currentUsed;
  const buildSubmitReq = () => ({ ...META_DEFAULTS, project_name: projectName, items: pendingItems });

  const handleSave = async () => {
    if (!projectName) { showToast('프로젝트를 먼저 선택해 주세요.'); return; }
    if (pendingItems.length === 0) { showToast('실적 항목을 하나 이상 추가하세요.'); return; }
    setSaving(true);
    try {
      const submitReq = buildSubmitReq();
      await activityExpenseApi.submitExpenses(submitReq);
      setLastSubmitReq(submitReq);
      setPendingItems([]);
      showToast('엑셀 파일이 저장되었습니다.');
      setEmailModal(true);
    } catch (e) {
      const detail = e.response?.data?.detail;
      if (detail?.includes('초과')) setBudgetAlert(detail);
      else showToast('저장 중 오류: ' + (detail || e.message || ''));
    } finally { setSaving(false); }
  };

  const handleSendOutlook = async () => {
    if (!lastSubmitReq) return;
    setSending(true);
    try { await activityExpenseApi.sendViaOutlook(lastSubmitReq); showToast('이메일이 발송되었습니다.'); setEmailModal(false); }
    catch (e) { showToast('발송 실패: ' + (e.response?.data?.detail || e.message || '')); }
    finally { setSending(false); }
  };

  const handleSendSmtp = async () => {
    if (!lastSubmitReq) return;
    setSending(true); setSmtpError('');
    try { await activityExpenseApi.sendEmail(lastSubmitReq); showToast('이메일이 발송되었습니다.'); setEmailModal(false); }
    catch (e) { setSmtpError(e.response?.data?.detail || e.message || '알 수 없는 오류'); }
    finally { setSending(false); }
  };

  const errStyle = (f) => ({ borderColor: draftErrors[f] ? '#C44B3D' : undefined });

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: 68, right: 20, zIndex: 9999,
          background: 'rgba(61,139,110,0.1)', color: '#1E5E47',
          border: '1px solid rgba(61,139,110,0.3)',
          padding: '10px 20px', borderRadius: 8, fontSize: 13,
          fontFamily: FONT, boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}>
          {toast}
        </div>
      )}

      {/* 예산 초과 팝업 */}
      {budgetAlert && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{
            background: '#F2EEE9', border: '1px solid #DDD8D0',
            borderRadius: 14, padding: 28, width: 420, fontFamily: FONT,
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#C44B3D', marginBottom: 12 }}>예산 초과</div>
            <div style={{ fontSize: 13, color: '#111009', marginBottom: 20, lineHeight: 1.6 }}>{budgetAlert}</div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-primary" onClick={() => setBudgetAlert('')}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 이메일 발송 모달 */}
      {emailModal && lastSubmitReq && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998 }}>
          <div style={{
            background: '#F2EEE9', border: '1px solid #DDD8D0',
            borderRadius: 14, padding: 28, width: 420, fontFamily: FONT,
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, color: '#111009' }}>이메일 발송</div>
            <div style={{ fontSize: 13, color: '#3D3935', marginBottom: 4 }}>정말 이메일을 보내시겠습니까?</div>
            <div style={{ fontSize: 11, color: '#7A7470', marginBottom: 16, background: '#F2EEE9', borderRadius: 6, padding: '8px 12px', border: '1px solid #DDD8D0' }}>
              수신: donggun.kim@hyundai.com<br />
              참조: kjk9901@hyundai.com<br />
              첨부: PM활동비_{lastSubmitReq.manager}_{lastSubmitReq.items[0]?.date?.replace(/-/g, '')}.xlsx
            </div>

            <div
              style={{
                background: sending ? '#F2EEE9' : 'rgba(74,125,181,0.07)',
                border: '1px solid rgba(74,125,181,0.25)',
                borderRadius: 8, padding: '12px 14px', marginBottom: 10,
                cursor: sending ? 'not-allowed' : 'pointer',
              }}
              onClick={!sending ? handleSendOutlook : undefined}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: '#2A5888', marginBottom: 3 }}>
                {sending ? '⏳ 발송 중...' : '📨 Outlook으로 즉시 발송 (권장)'}
              </div>
              <div style={{ fontSize: 11, color: '#7A7470' }}>첨부파일 포함해 자동 발송됩니다.</div>
              <div style={{ fontSize: 11, color: '#A8780A', marginTop: 4 }}>
                ⚠️ 백엔드가 실행 중인 PC의 Outlook이 열립니다.
              </div>
            </div>

            <div
              style={{
                background: '#F2EEE9',
                border: '1px solid #DDD8D0',
                borderRadius: 8, padding: '12px 14px',
                cursor: sending ? 'not-allowed' : 'pointer',
              }}
              onClick={!sending ? handleSendSmtp : undefined}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: '#111009', marginBottom: 3 }}>⚡ SMTP 즉시 발송</div>
              <div style={{ fontSize: 11, color: '#7A7470' }}>backend/.env에 SMTP 설정이 필요합니다.</div>
            </div>

            {smtpError && (
              <div style={{ marginTop: 8, padding: '10px 14px', borderRadius: 6, background: 'rgba(196,75,61,0.08)', border: '1px solid rgba(196,75,61,0.3)', fontSize: 12, color: '#9A2A1C', lineHeight: 1.6 }}>
                ⚠️ 발송 실패: {smtpError}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button className="btn-secondary" onClick={() => { setEmailModal(false); setSmtpError(''); }} disabled={sending}>취소</button>
            </div>
          </div>
        </div>
      )}

      {/* 프로젝트 없을 때 */}
      {projects.length === 0 && (
        <div style={{ background: 'rgba(168,120,10,0.07)', border: '1px solid rgba(168,120,10,0.3)', borderRadius: 8, padding: '14px 18px', marginBottom: 20, fontSize: 13, color: '#7A5500' }}>
          프로젝트를 먼저 등록하세요.{' '}
          <a href="/process" style={{ color: '#4A7DB5', fontWeight: 600 }}>→ 프로세스 관리</a>
        </div>
      )}

      {/* 프로젝트 선택 */}
      {projects.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <Field label="프로젝트" required>
            <select className="form-input" value={projectName} onChange={e => setProjectName(e.target.value)} style={{ maxWidth: 400 }}>
              {projects.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
          </Field>
          {projectName && (
            <div style={{ fontSize: 12, color: '#7A7470', marginTop: 6 }}>
              이번 달 사용: <strong style={{ color: '#111009' }}>{fmt(currentUsed)}원</strong> / 예산: {fmt(MONTHLY_BUDGET)}원 / 잔여:{' '}
              <strong style={{ color: remaining < 0 ? '#C44B3D' : '#1E5E47' }}>
                {remaining < 0 ? `초과 ${fmt(-remaining)}원` : `${fmt(remaining)}원`}
              </strong>
            </div>
          )}
        </div>
      )}

      {/* 읽기전용 메타 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#3D3935', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
          기본 정보 (읽기 전용)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <ReadonlyField label="부서" value={META_DEFAULTS.department} />
          <ReadonlyField label="부서코드" value={META_DEFAULTS.department_code} />
          <ReadonlyField label="담당자" value={META_DEFAULTS.manager} />
          <ReadonlyField label="사번" value={META_DEFAULTS.employee_id} />
        </div>
      </div>

      {/* 항목 입력 폼 */}
      <div style={{ borderTop: '1px solid #DDD8D0', paddingTop: 20, marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#3D3935', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>
          항목 입력
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="사용목적" required>
            <select className="form-input" value={draft.purpose} onChange={e => setDraftField('purpose', e.target.value)}>
              {['식사', '다과', '교통비'].map(o => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="유형" required>
            <select className="form-input" value={draft.expense_type} onChange={e => setDraftField('expense_type', e.target.value)}>
              {['식사', '다과', '교통비'].map(o => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="참석자(PM)" required>
            <input className="form-input" value={draft.attendees} onChange={e => setDraftField('attendees', e.target.value)} placeholder="예: 김정기, 홍길동" style={errStyle('attendees')} />
            {draftErrors.attendees && <div style={{ fontSize: 11, color: '#C44B3D', marginTop: 3 }}>{draftErrors.attendees}</div>}
          </Field>
          <Field label="일자" required>
            <input className="form-input" type="date" value={draft.date} onChange={e => setDraftField('date', e.target.value)} style={errStyle('date')} />
            {draftErrors.date && <div style={{ fontSize: 11, color: '#C44B3D', marginTop: 3 }}>{draftErrors.date}</div>}
          </Field>
          <Field label="법인카드 번호">
            <input className="form-input" value={draft.card_number} onChange={e => setDraftField('card_number', e.target.value)} />
          </Field>
          <Field label="승인번호" required>
            <input className="form-input" value={draft.approval_number} onChange={e => setDraftField('approval_number', e.target.value.replace(/\D/g, ''))} placeholder="숫자만 입력" style={errStyle('approval_number')} />
            {draftErrors.approval_number && <div style={{ fontSize: 11, color: '#C44B3D', marginTop: 3 }}>{draftErrors.approval_number}</div>}
          </Field>
          <Field label="장소" required>
            <input className="form-input" value={draft.location} onChange={e => setDraftField('location', e.target.value)} placeholder="예: 양재 스타벅스" style={errStyle('location')} />
            {draftErrors.location && <div style={{ fontSize: 11, color: '#C44B3D', marginTop: 3 }}>{draftErrors.location}</div>}
          </Field>
          <Field label="사용금액 (원)" required>
            <input className="form-input" type="number" value={draft.amount} onChange={e => setDraftField('amount', e.target.value)} placeholder="예: 35000" min="0" style={errStyle('amount')} />
            {draftErrors.amount && <div style={{ fontSize: 11, color: '#C44B3D', marginTop: 3 }}>{draftErrors.amount}</div>}
            {draft.amount && Number(draft.amount) > 0 && <div style={{ fontSize: 11, color: '#7A7470', marginTop: 3 }}>{fmt(draft.amount)}원</div>}
          </Field>
        </div>
        <div style={{ marginTop: 14 }}>
          <Field label="비고">
            <input className="form-input" value={draft.memo} onChange={e => setDraftField('memo', e.target.value)} placeholder="추가 메모 (선택)" />
          </Field>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
          <button className="btn-primary" onClick={handleAddItem}>+ 추가</button>
        </div>
      </div>

      {/* 대기 항목 */}
      {pendingItems.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#3D3935', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
            제출 대기 목록 ({pendingItems.length}건)
          </div>
          <div style={{ background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 10, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F2EEE9' }}>
                  {['구분', '목적', '유형', '참석자', '일자', '장소', '금액', ''].map(h => (
                    <th key={h} style={{ padding: '8px 10px', textAlign: h === '금액' ? 'right' : 'center', fontWeight: 600, color: '#7A7470', borderBottom: '1px solid #DDD8D0' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendingItems.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #EDE8E2' }}>
                    <td style={{ padding: '7px 10px', textAlign: 'center', color: '#7A7470' }}>{idx + 1}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center', color: '#111009' }}>{item.purpose}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center', color: '#111009' }}>{item.expense_type}</td>
                    <td style={{ padding: '7px 10px', color: '#111009' }}>{item.attendees}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center', color: '#7A7470' }}>{item.date}</td>
                    <td style={{ padding: '7px 10px', color: '#111009' }}>{item.location}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right', fontWeight: 600, color: '#D4613E' }}>{fmt(item.amount)}원</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>
                      <button onClick={() => handleRemoveItem(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#C44B3D', fontSize: 15, lineHeight: 1 }} title="삭제">×</button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#F2EEE9', fontWeight: 700 }}>
                  <td colSpan={6} style={{ padding: '8px 10px', textAlign: 'right', color: '#7A7470' }}>합계</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right', color: '#D4613E' }}>{fmt(pendingTotal)}원</td>
                  <td />
                </tr>
                <tr>
                  <td colSpan={8} style={{ padding: '6px 10px', fontSize: 11, color: '#7A7470', textAlign: 'right' }}>
                    기존 {fmt(currentUsed)}원 + 입력 {fmt(pendingTotal)}원 = {fmt(currentUsed + pendingTotal)}원 / 잔여{' '}
                    <strong style={{ color: (currentUsed + pendingTotal) > MONTHLY_BUDGET ? '#C44B3D' : '#1E5E47' }}>
                      {(currentUsed + pendingTotal) > MONTHLY_BUDGET
                        ? `초과 ${fmt(currentUsed + pendingTotal - MONTHLY_BUDGET)}원`
                        : `${fmt(MONTHLY_BUDGET - currentUsed - pendingTotal)}원`}
                    </strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* 저장 버튼 */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 16, borderTop: '1px solid #DDD8D0' }}>
        <button className="btn-secondary" onClick={() => { setPendingItems([]); setDraft(BLANK_ITEM); setDraftErrors({}); }}>초기화</button>
        <button className="btn-primary" onClick={handleSave} disabled={saving || pendingItems.length === 0}>
          {saving ? '저장 중...' : `💾 저장 및 엑셀 다운로드 (${pendingItems.length}건)`}
        </button>
      </div>
    </div>
  );
};

// ── 메인 페이지 ───────────────────────────────────────────────────────────────

const ActivityExpensePage = () => {
  const [tab, setTab] = useState('input');

  return (
    <div style={{ fontFamily: FONT }}>
      <div className="card">
        <div style={{ marginBottom: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#D4613E', letterSpacing: 2.5, textTransform: 'uppercase', marginBottom: 8 }}>
            PM Expense
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#111009', letterSpacing: -0.6, marginBottom: 4 }}>
            PM 활동비 실적 관리
          </div>
          <div style={{ fontSize: 12, color: '#7A7470', marginBottom: 20 }}>
            월 예산 120,000원 · 저장 시 엑셀 다운로드 + 이메일 발송 옵션
          </div>
          <div style={{ borderBottom: '1px solid #DDD8D0', marginBottom: 24, display: 'flex' }}>
            {[{ id: 'summary', label: '사용 현황' }, { id: 'input', label: '실적 입력' }].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: '8px 20px', fontSize: 13, fontWeight: tab === t.id ? 700 : 400, cursor: 'pointer',
                border: 'none', background: 'none', outline: 'none', fontFamily: FONT,
                borderBottom: tab === t.id ? '2px solid #D4613E' : '2px solid transparent',
                color: tab === t.id ? '#111009' : '#7A7470',
                marginBottom: -1, transition: 'color 0.15s',
              }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {tab === 'summary' ? <SummaryTab /> : <InputTab />}
      </div>
    </div>
  );
};

export default ActivityExpensePage;
