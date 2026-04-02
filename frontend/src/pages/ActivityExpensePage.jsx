import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { activityExpenseApi } from '../api/activityExpenseApi';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';
const MONTHLY_BUDGET = 120_000;

const META_DEFAULTS = {
  department: '판매시스템PM팀',
  department_code: '101YKLA',
  manager: '김정기',
  employee_id: '6427338',
};

const BLANK_ITEM = {
  purpose: '식사',
  expense_type: '식사',
  attendees: '',
  date: '',
  card_number: '4025-9610-8116-7500',
  approval_number: '',
  location: '',
  amount: '',
  memo: '',
};

// ── 유틸 ──────────────────────────────────────────────────────────────────────

const fmt = (n) => Number(n).toLocaleString();
const currentYearMonth = () => new Date().toISOString().slice(0, 7);

// ── 서브 컴포넌트 ─────────────────────────────────────────────────────────────

const ReadonlyField = ({ label, value }) => (
  <div>
    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#57606A', marginBottom: 4 }}>
      {label}
    </label>
    <input
      className="form-input"
      value={value}
      readOnly
      style={{ background: '#F6F8FA', color: '#57606A', cursor: 'not-allowed' }}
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
    try {
      const res = await activityExpenseApi.getSummary(m);
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(month); }, [month, load]);

  const projects = data ? Object.keys(data.summary) : [];

  return (
    <div>
      {/* 월 선택 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#24292F' }}>기준 월</label>
        <input
          type="month"
          className="form-input"
          value={month}
          onChange={e => setMonth(e.target.value)}
          style={{ width: 160 }}
        />
      </div>

      {loading && <div style={{ color: '#57606A', fontSize: 13 }}>불러오는 중...</div>}

      {!loading && projects.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '40px 0', color: '#57606A', fontSize: 13,
        }}>
          {month} 실적이 없습니다.
        </div>
      )}

      {!loading && projects.map(proj => {
        const used = data.summary[proj];
        const pct = Math.min(100, Math.round((used / MONTHLY_BUDGET) * 100));
        const remaining = MONTHLY_BUDGET - used;
        const over = used > MONTHLY_BUDGET;
        return (
          <div key={proj} style={{
            border: '1px solid #D0D7DE', borderRadius: 8, padding: '16px 20px',
            marginBottom: 12, background: '#fff',
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#24292F', marginBottom: 8 }}>
              {proj}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#57606A' }}>월 예산</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#24292F' }}>{fmt(MONTHLY_BUDGET)}원</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#57606A' }}>사용</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: over ? '#D1242F' : '#CF6C00' }}>{fmt(used)}원</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: '#57606A' }}>잔여</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: over ? '#D1242F' : '#1A7F37' }}>
                  {over ? `초과 ${fmt(used - MONTHLY_BUDGET)}원` : `${fmt(remaining)}원`}
                </div>
              </div>
            </div>
            {/* 진행 바 */}
            <div style={{ background: '#F6F8FA', borderRadius: 4, height: 8, overflow: 'hidden' }}>
              <div style={{
                width: `${pct}%`, height: '100%', borderRadius: 4,
                background: over ? '#D1242F' : pct >= 80 ? '#CF6C00' : '#1A7F37',
                transition: 'width 0.3s',
              }} />
            </div>
            <div style={{ fontSize: 11, color: '#57606A', marginTop: 4, textAlign: 'right' }}>{pct}% 사용</div>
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

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // 프로젝트 목록 로드
  useEffect(() => {
    axios.get('/api/projects').then(res => {
      const list = res.data.projects || [];
      setProjects(list);
      if (list.length > 0) setProjectName(list[0].name);
    }).catch(() => {});
  }, []);

  // 현재 월 사용금액 로드
  useEffect(() => {
    activityExpenseApi.getSummary(currentYearMonth()).then(res => {
      setMonthlySummary(res.summary || {});
    }).catch(() => {});
  }, [saving]); // 저장 후 갱신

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
    setDraft(BLANK_ITEM);
    setDraftErrors({});
  };

  const handleRemoveItem = (idx) => {
    setPendingItems(prev => prev.filter((_, i) => i !== idx));
  };

  const pendingTotal = pendingItems.reduce((s, i) => s + i.amount, 0);
  const currentUsed = monthlySummary[projectName] || 0;
  const remaining = MONTHLY_BUDGET - currentUsed;

  const buildSubmitReq = () => ({
    ...META_DEFAULTS,
    project_name: projectName,
    items: pendingItems,
  });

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
      if (detail && detail.includes('초과')) {
        setBudgetAlert(detail);
      } else {
        showToast('저장 중 오류: ' + (detail || e.message || ''));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSendOutlook = async () => {
    if (!lastSubmitReq) return;
    setSending(true);
    try {
      await activityExpenseApi.sendViaOutlook(lastSubmitReq);
      showToast('이메일이 발송되었습니다.');
      setEmailModal(false);
    } catch (e) {
      showToast('발송 실패: ' + (e.response?.data?.detail || e.message || ''));
    } finally {
      setSending(false);
    }
  };

  const handleSendSmtp = async () => {
    if (!lastSubmitReq) return;
    setSending(true);
    setSmtpError('');
    try {
      await activityExpenseApi.sendEmail(lastSubmitReq);
      showToast('이메일이 발송되었습니다.');
      setEmailModal(false);
    } catch (e) {
      setSmtpError(e.response?.data?.detail || e.message || '알 수 없는 오류');
    } finally {
      setSending(false);
    }
  };

  const errStyle = (f) => ({ borderColor: draftErrors[f] ? '#D1242F' : undefined });

  return (
    <div>
      {/* 토스트 */}
      {toast && (
        <div style={{
          position: 'fixed', top: 20, right: 20, zIndex: 9999,
          background: '#1A7F37', color: '#fff',
          padding: '10px 20px', borderRadius: 6, fontSize: 13,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toast}
        </div>
      )}

      {/* 예산 초과 팝업 */}
      {budgetAlert && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
        }}>
          <div style={{
            background: '#fff', borderRadius: 8, padding: 28, width: 420,
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)', fontFamily: FONT,
          }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#D1242F', marginBottom: 12 }}>
              예산 초과
            </div>
            <div style={{ fontSize: 13, color: '#24292F', marginBottom: 20, lineHeight: 1.6 }}>
              {budgetAlert}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-primary" onClick={() => setBudgetAlert('')}>확인</button>
            </div>
          </div>
        </div>
      )}

      {/* 이메일 발송 모달 */}
      {emailModal && lastSubmitReq && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9998,
        }}>
          <div style={{
            background: '#fff', borderRadius: 8, padding: 28, width: 420,
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)', fontFamily: FONT,
          }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, color: '#24292F' }}>
              이메일 발송
            </div>
            <div style={{ fontSize: 13, color: '#57606A', marginBottom: 4 }}>정말 이메일을 보내시겠습니까?</div>
            <div style={{
              fontSize: 11, color: '#6E7681', marginBottom: 16,
              background: '#F6F8FA', borderRadius: 6, padding: '8px 12px',
            }}>
              수신: donggun.kim@hyundai.com<br />
              참조: kjk9901@hyundai.com<br />
              첨부: PM활동비_{lastSubmitReq.manager}_{lastSubmitReq.items[0]?.date?.replace(/-/g, '')}.xlsx
            </div>

            <div
              style={{
                border: '1px solid #0969DA', borderRadius: 6, padding: '12px 14px',
                marginBottom: 10, cursor: sending ? 'not-allowed' : 'pointer',
                background: sending ? '#f6f8fa' : '#EFF6FF',
              }}
              onClick={!sending ? handleSendOutlook : undefined}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: '#0969DA', marginBottom: 3 }}>
                {sending ? '⏳ 발송 중...' : '📨 Outlook으로 즉시 발송 (권장)'}
              </div>
              <div style={{ fontSize: 11, color: '#57606A' }}>첨부파일 포함해 자동 발송됩니다.</div>
              <div style={{ fontSize: 11, color: '#D4A017', marginTop: 4 }}>
                ⚠️ 백엔드가 실행 중인 PC의 Outlook이 열립니다. 다른 PC에서 접속 중이라면 주의하세요.
              </div>
            </div>

            <div
              style={{
                border: '1px solid #D0D7DE', borderRadius: 6, padding: '12px 14px',
                cursor: sending ? 'not-allowed' : 'pointer',
                background: sending ? '#f6f8fa' : '#fff',
              }}
              onClick={!sending ? handleSendSmtp : undefined}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: '#24292F', marginBottom: 3 }}>
                ⚡ SMTP 즉시 발송
              </div>
              <div style={{ fontSize: 11, color: '#57606A' }}>backend/.env에 SMTP_HOST, SMTP_PASSWORD 설정이 필요합니다.</div>
            </div>

            {smtpError && (
              <div style={{
                marginTop: 8, marginBottom: 8, padding: '10px 14px', borderRadius: 6,
                background: '#FFEBE9', border: '1px solid #FFCECB',
                fontSize: 12, color: '#D1242F', lineHeight: 1.6,
              }}>
                ⚠️ 발송 실패: {smtpError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                className="btn-secondary"
                onClick={() => { setEmailModal(false); setSmtpError(''); }}
                disabled={sending}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 프로젝트 없을 때 */}
      {projects.length === 0 && (
        <div style={{
          background: '#FFF8C5', border: '1px solid #D4A017', borderRadius: 8,
          padding: '14px 18px', marginBottom: 20, fontSize: 13, color: '#7D4E00',
        }}>
          프로젝트를 먼저 등록하세요.{' '}
          <a href="/process" style={{ color: '#0969DA', fontWeight: 600 }}>→ 프로세스 관리</a>
        </div>
      )}

      {/* 프로젝트 선택 */}
      {projects.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <Field label="프로젝트" required>
            <select
              className="form-input"
              value={projectName}
              onChange={e => setProjectName(e.target.value)}
              style={{ maxWidth: 400 }}
            >
              {projects.map(p => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>
          </Field>
          {projectName && (
            <div style={{ fontSize: 12, color: '#57606A', marginTop: 6 }}>
              이번 달 사용: <strong>{fmt(currentUsed)}원</strong> / 예산: {fmt(MONTHLY_BUDGET)}원 / 잔여:{' '}
              <strong style={{ color: remaining < 0 ? '#D1242F' : '#1A7F37' }}>
                {remaining < 0 ? `초과 ${fmt(-remaining)}원` : `${fmt(remaining)}원`}
              </strong>
            </div>
          )}
        </div>
      )}

      {/* 읽기전용 메타 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{
          fontSize: 11, fontWeight: 600, color: '#57606A',
          textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10,
        }}>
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
      <div style={{ borderTop: '1px solid #D0D7DE', paddingTop: 20, marginBottom: 20 }}>
        <div style={{
          fontSize: 11, fontWeight: 600, color: '#57606A',
          textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12,
        }}>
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
            <input className="form-input" value={draft.attendees}
              onChange={e => setDraftField('attendees', e.target.value)}
              placeholder="예: 김정기, 홍길동" style={errStyle('attendees')} />
            {draftErrors.attendees && <div style={{ fontSize: 11, color: '#D1242F', marginTop: 3 }}>{draftErrors.attendees}</div>}
          </Field>

          <Field label="일자" required>
            <input className="form-input" type="date" value={draft.date}
              onChange={e => setDraftField('date', e.target.value)} style={errStyle('date')} />
            {draftErrors.date && <div style={{ fontSize: 11, color: '#D1242F', marginTop: 3 }}>{draftErrors.date}</div>}
          </Field>

          <Field label="법인카드 번호">
            <input className="form-input" value={draft.card_number}
              onChange={e => setDraftField('card_number', e.target.value)} />
          </Field>

          <Field label="승인번호" required>
            <input className="form-input" value={draft.approval_number}
              onChange={e => setDraftField('approval_number', e.target.value.replace(/\D/g, ''))}
              placeholder="숫자만 입력" style={errStyle('approval_number')} />
            {draftErrors.approval_number && <div style={{ fontSize: 11, color: '#D1242F', marginTop: 3 }}>{draftErrors.approval_number}</div>}
          </Field>

          <Field label="장소" required>
            <input className="form-input" value={draft.location}
              onChange={e => setDraftField('location', e.target.value)}
              placeholder="예: 양재 스타벅스" style={errStyle('location')} />
            {draftErrors.location && <div style={{ fontSize: 11, color: '#D1242F', marginTop: 3 }}>{draftErrors.location}</div>}
          </Field>

          <Field label="사용금액 (원)" required>
            <input className="form-input" type="number" value={draft.amount}
              onChange={e => setDraftField('amount', e.target.value)}
              placeholder="예: 35000" min="0" style={errStyle('amount')} />
            {draftErrors.amount && <div style={{ fontSize: 11, color: '#D1242F', marginTop: 3 }}>{draftErrors.amount}</div>}
            {draft.amount && Number(draft.amount) > 0 && (
              <div style={{ fontSize: 11, color: '#57606A', marginTop: 3 }}>{fmt(draft.amount)}원</div>
            )}
          </Field>
        </div>

        <div style={{ marginTop: 14 }}>
          <Field label="비고">
            <input className="form-input" value={draft.memo}
              onChange={e => setDraftField('memo', e.target.value)} placeholder="추가 메모 (선택)" />
          </Field>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
          <button className="btn-primary" onClick={handleAddItem}>+ 추가</button>
        </div>
      </div>

      {/* 대기 항목 목록 */}
      {pendingItems.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{
            fontSize: 11, fontWeight: 600, color: '#57606A',
            textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8,
          }}>
            제출 대기 목록 ({pendingItems.length}건)
          </div>
          <div style={{ border: '1px solid #D0D7DE', borderRadius: 8, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#F6F8FA' }}>
                  {['구분', '목적', '유형', '참석자', '일자', '장소', '금액', '삭제'].map(h => (
                    <th key={h} style={{
                      padding: '8px 10px', textAlign: h === '금액' ? 'right' : 'center',
                      fontWeight: 600, color: '#57606A', borderBottom: '1px solid #D0D7DE',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendingItems.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F0F2F4' }}>
                    <td style={{ padding: '7px 10px', textAlign: 'center', color: '#57606A' }}>{idx + 1}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>{item.purpose}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>{item.expense_type}</td>
                    <td style={{ padding: '7px 10px' }}>{item.attendees}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>{item.date}</td>
                    <td style={{ padding: '7px 10px' }}>{item.location}</td>
                    <td style={{ padding: '7px 10px', textAlign: 'right', fontWeight: 600 }}>{fmt(item.amount)}원</td>
                    <td style={{ padding: '7px 10px', textAlign: 'center' }}>
                      <button
                        onClick={() => handleRemoveItem(idx)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer',
                          color: '#D1242F', fontSize: 15, lineHeight: 1,
                        }}
                        title="삭제"
                      >×</button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#F6F8FA', fontWeight: 700 }}>
                  <td colSpan={6} style={{ padding: '8px 10px', textAlign: 'right', color: '#24292F' }}>합계</td>
                  <td style={{ padding: '8px 10px', textAlign: 'right', color: '#24292F' }}>{fmt(pendingTotal)}원</td>
                  <td />
                </tr>
                <tr>
                  <td colSpan={8} style={{ padding: '6px 10px', fontSize: 11, color: '#57606A', textAlign: 'right' }}>
                    이번 달 기존 사용 {fmt(currentUsed)}원 + 입력 {fmt(pendingTotal)}원 = {fmt(currentUsed + pendingTotal)}원
                    {' '}/ 잔여{' '}
                    <strong style={{ color: (currentUsed + pendingTotal) > MONTHLY_BUDGET ? '#D1242F' : '#1A7F37' }}>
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
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 16, borderTop: '1px solid #D0D7DE' }}>
        <button
          className="btn-secondary"
          onClick={() => { setPendingItems([]); setDraft(BLANK_ITEM); setDraftErrors({}); }}
        >
          초기화
        </button>
        <button
          className="btn-primary"
          onClick={handleSave}
          disabled={saving || pendingItems.length === 0}
        >
          {saving ? '저장 중...' : `💾 저장 및 엑셀 다운로드 (${pendingItems.length}건)`}
        </button>
      </div>
    </div>
  );
};

// ── 메인 페이지 ───────────────────────────────────────────────────────────────

const ActivityExpensePage = () => {
  const [tab, setTab] = useState('input'); // 'summary' | 'input'

  const tabStyle = (t) => ({
    padding: '8px 20px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
    border: 'none', background: 'none', outline: 'none',
    borderBottom: tab === t ? '2px solid #0969DA' : '2px solid transparent',
    color: tab === t ? '#0969DA' : '#57606A',
  });

  return (
    <div style={{ fontFamily: FONT }}>
      <div className="card">
        {/* 헤더 */}
        <div style={{ marginBottom: 0, paddingBottom: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: '#24292F', marginBottom: 4 }}>💳 PM 활동비 실적 관리</div>
          <div style={{ fontSize: 12, color: '#57606A', marginBottom: 16 }}>
            월 예산 120,000원 | 저장 시 엑셀 다운로드 + 이메일 발송 옵션
          </div>

          {/* 탭 */}
          <div style={{ borderBottom: '1px solid #D0D7DE', marginBottom: 24, display: 'flex' }}>
            <button style={tabStyle('summary')} onClick={() => setTab('summary')}>사용 현황</button>
            <button style={tabStyle('input')} onClick={() => setTab('input')}>실적 입력</button>
          </div>
        </div>

        {tab === 'summary' ? <SummaryTab /> : <InputTab />}
      </div>
    </div>
  );
};

export default ActivityExpensePage;
