import React, { useState, useEffect, useRef, useCallback } from 'react';
import { checklistApi } from '../../api/checklistApi';
import ChecklistProgress from './ChecklistProgress';
import ChecklistTabs from './ChecklistTabs';
import ChecklistItem from './ChecklistItem';

const FONT = "'Inter', -apple-system, sans-serif";

const ChecklistMain = ({ projectId, projectName }) => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState({});
  const [answers, setAnswers] = useState({});
  const [progress, setProgress] = useState(null);
  const [activeCategory, setActiveCategory] = useState('착수전');
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const saveQueueRef = useRef({});
  const saveTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const loadChecklist = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await checklistApi.getProjectChecklist(projectId);
      setItems(res.data.items || []);
      setCategories(res.data.categories || {});
      setAnswers(res.data.answers || {});
      setProgress(res.data.progress || null);
    } catch (e) {
      console.error('Failed to load checklist', e);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadChecklist(); }, [loadChecklist]);

  useEffect(() => {
    if (items.length === 0) return;
    const catItems = items.filter(i => i.category === activeCategory);
    const firstUnanswered = catItems.find(i => !answers[i.id]?.main);
    setExpandedId(firstUnanswered?.id || catItems[0]?.id || null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, items.length]);

  const flushSaveQueue = useCallback(async () => {
    if (Object.keys(saveQueueRef.current).length === 0) return;
    const toSave = { ...saveQueueRef.current };
    saveQueueRef.current = {};
    setSaving(true);
    try {
      const res = await checklistApi.saveAnswers(projectId, toSave);
      setAnswers(prev => ({ ...prev, ...res.data.answers }));
      setProgress(res.data.progress);
    } catch (e) {
      console.error('Failed to save answers', e);
    } finally {
      setSaving(false);
    }
  }, [projectId]);

  const handleAnswerChange = useCallback((itemId, newAnswer) => {
    setAnswers(prev => ({ ...prev, [itemId]: newAnswer }));
    saveQueueRef.current[itemId] = newAnswer;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(flushSaveQueue, 800);
  }, [flushSaveQueue]);

  const handleAnswered = useCallback((itemId) => {
    const catItems = items.filter(i => i.category === activeCategory);
    const idx = catItems.findIndex(i => i.id === itemId);
    if (idx >= 0 && idx < catItems.length - 1) {
      setExpandedId(catItems[idx + 1].id);
    } else {
      setExpandedId(null);
    }
  }, [items, activeCategory]);

  const filteredItems = items.filter(item => item.category === activeCategory);
  const catAnsweredCount = filteredItems.filter(i => answers[i.id]?.main).length;
  const catRequiredCount = filteredItems.filter(i => i.is_required).length;
  const catRequiredAnsweredCount = filteredItems.filter(i => i.is_required && answers[i.id]?.main).length;
  const totalAnswered = items.filter(i => answers[i.id]?.main).length;
  const reqAllDone = catRequiredCount > 0 && catRequiredAnsweredCount === catRequiredCount;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: '#7A7470', fontFamily: FONT }}>
        <div className="spinner" style={{ margin: '0 auto 12px' }} />
        <div style={{ fontSize: 13 }}>체크리스트 로딩 중...</div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: FONT }}>
      {/* Project header */}
      <div style={{
        marginBottom: 12,
        padding: '12px 16px',
        background: '#F2EEE9',
        border: '1px solid #DDD8D0',
        borderRadius: 10,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#111009' }}>{projectName}</div>
          <div style={{ fontSize: 12, color: '#7A7470', marginTop: 2 }}>
            전체 {totalAnswered}/{items.length} 항목 답변 완료
            {saving && <span style={{ marginLeft: 10, color: '#C8C2BA' }}>저장 중...</span>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {savedToast && (
            <span style={{ fontSize: 11, color: '#3D8B6E', fontWeight: 600, transition: 'opacity 0.3s' }}>
              저장됨
            </span>
          )}
          <button
            onClick={async () => {
              await flushSaveQueue();
              setSavedToast(true);
              if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
              toastTimerRef.current = setTimeout(() => setSavedToast(false), 2000);
            }}
            disabled={saving}
            className="btn-secondary"
            style={{ padding: '5px 12px', fontSize: 12 }}
          >
            임시저장
          </button>
          <button onClick={loadChecklist} className="btn-secondary" style={{ padding: '5px 12px', fontSize: 12 }}>
            새로고침
          </button>
        </div>
      </div>

      {/* ── Progress bar at top (full width) ── */}
      <ChecklistProgress progress={progress} />

      {/* ── Two-column layout: tabs left, items right ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '188px 1fr', gap: 16, alignItems: 'start' }}>
        {/* Left: Category tabs only */}
        <ChecklistTabs
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          progress={progress}
        />

        {/* Right: Items */}
        <div>
          {/* Category header */}
          {categories[activeCategory] && (
            <div style={{
              marginBottom: 12,
              padding: '11px 16px',
              background: '#F2EEE9',
              border: '1px solid #DDD8D0',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', gap: 10,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}>
              <span style={{ fontSize: 18 }}>{categories[activeCategory].icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#111009' }}>
                  {categories[activeCategory].label}
                </div>
                <div style={{ fontSize: 11, color: '#7A7470', marginTop: 1 }}>
                  전체 {filteredItems.length}개 · 답변 완료 {catAnsweredCount}개
                </div>
              </div>
              {catRequiredCount > 0 && (
                <span style={{
                  padding: '2px 8px', borderRadius: 20,
                  border: `1px solid ${reqAllDone ? 'rgba(61,139,110,0.4)' : 'rgba(168,120,10,0.4)'}`,
                  background: reqAllDone ? 'rgba(61,139,110,0.1)' : 'rgba(168,120,10,0.1)',
                  color: reqAllDone ? '#3D8B6E' : '#A8780A',
                  fontSize: 11, fontWeight: 700, flexShrink: 0, whiteSpace: 'nowrap',
                }}>
                  필수 {catRequiredAnsweredCount}/{catRequiredCount}
                </span>
              )}
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '40px 0', color: '#7A7470',
              background: '#F2EEE9', border: '1px solid #DDD8D0', borderRadius: 8,
            }}>
              항목이 없습니다.
            </div>
          ) : (
            filteredItems.map(item => (
              <ChecklistItem
                key={item.id}
                item={item}
                answer={answers[item.id] || {}}
                onAnswerChange={handleAnswerChange}
                expanded={expandedId === item.id}
                onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
                onAnswered={handleAnswered}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ChecklistMain;
