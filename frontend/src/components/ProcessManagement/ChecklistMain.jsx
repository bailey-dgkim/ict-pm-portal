import React, { useState, useEffect, useRef, useCallback } from 'react';
import { checklistApi } from '../../api/checklistApi';
import ChecklistProgress from './ChecklistProgress';
import ChecklistTabs from './ChecklistTabs';
import ChecklistItem from './ChecklistItem';

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif';

const ChecklistMain = ({ projectId, projectName }) => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState({});
  const [answers, setAnswers] = useState({});
  const [progress, setProgress] = useState(null);
  const [activeCategory, setActiveCategory] = useState('착수전');
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const saveQueueRef = useRef({});
  const saveTimerRef = useRef(null);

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

  // When category changes, expand the first unanswered item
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
      <div style={{ textAlign: 'center', padding: '60px 0', color: '#57606A', fontFamily: FONT }}>
        <div className="spinner" style={{ margin: '0 auto 12px', borderTopColor: '#0969DA' }} />
        <div style={{ fontSize: 13 }}>체크리스트 로딩 중...</div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: FONT }}>
      {/* Project header */}
      <div style={{
        marginBottom: 20,
        padding: '12px 16px',
        background: '#FFFFFF',
        border: '1px solid #D0D7DE',
        borderRadius: 6,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15, color: '#24292F' }}>{projectName}</div>
          <div style={{ fontSize: 12, color: '#57606A', marginTop: 3 }}>
            전체 {totalAnswered}/{items.length} 항목 답변 완료
            {saving && (
              <span style={{ marginLeft: 10, color: '#6E7681', fontWeight: 500 }}>저장 중...</span>
            )}
          </div>
        </div>
        <button
          onClick={loadChecklist}
          style={{
            padding: '5px 12px', fontSize: 12, borderRadius: 6,
            border: '1px solid #D0D7DE', background: '#F6F8FA',
            color: '#24292F', cursor: 'pointer', fontWeight: 500,
            fontFamily: FONT,
          }}
        >
          새로고침
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '188px 1fr', gap: 16, alignItems: 'start' }}>
        {/* Left: Progress + Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <ChecklistProgress progress={progress} />
          <ChecklistTabs
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            progress={progress}
          />
        </div>

        {/* Right: Items */}
        <div>
          {/* Category header */}
          {categories[activeCategory] && (
            <div style={{
              marginBottom: 16,
              padding: '11px 16px',
              background: '#F6F8FA',
              border: '1px solid #D0D7DE',
              borderRadius: 6,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 18 }}>{categories[activeCategory].icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: '#24292F' }}>
                  {categories[activeCategory].label}
                </div>
                <div style={{ fontSize: 11, color: '#57606A', marginTop: 1 }}>
                  전체 {filteredItems.length}개 · 답변 완료 {catAnsweredCount}개
                </div>
              </div>
              {catRequiredCount > 0 && (
                <span style={{
                  padding: '2px 8px',
                  borderRadius: 20,
                  border: `1px solid ${reqAllDone ? '#82E0A8' : '#D4A72C'}`,
                  background: reqAllDone ? '#DAFBE1' : '#FFF8C5',
                  color: reqAllDone ? '#1A7F37' : '#7D4E00',
                  fontSize: 11, fontWeight: 600, flexShrink: 0, whiteSpace: 'nowrap',
                }}>
                  필수 {catRequiredAnsweredCount}/{catRequiredCount}
                </span>
              )}
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '40px 0', color: '#57606A',
              background: '#FFFFFF', border: '1px solid #D0D7DE', borderRadius: 6,
              fontFamily: FONT,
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
