import React, { useState, useEffect, useRef, useCallback } from 'react';
import { checklistApi } from '../../api/checklistApi';
import ChecklistProgress from './ChecklistProgress';
import ChecklistTabs from './ChecklistTabs';
import ChecklistItem from './ChecklistItem';

const CATEGORY_ORDER = ['착수전', '착수', '분석설계', '개발중', '오픈전', '오픈후', '상시'];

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
    // Update local state immediately
    setAnswers(prev => ({ ...prev, [itemId]: newAnswer }));
    // Queue for batch save
    saveQueueRef.current[itemId] = newAnswer;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(flushSaveQueue, 800);
  }, [flushSaveQueue]);

  // Auto-advance: after answering an item, expand the next one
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
  const answeredCount = items.filter(item => {
    const ans = answers[item.id];
    return ans?.main === 'yes' || ans?.main === 'no';
  }).length;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
        <div className="spinner" style={{ margin: '0 auto 12px', borderTopColor: '#1F4E78' }} />
        체크리스트 로딩 중...
      </div>
    );
  }

  return (
    <div>
      {/* Project header */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{projectName}</div>
          <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>
            {answeredCount}/{items.length} 항목 답변 완료
            {saving && <span style={{ marginLeft: 8, color: '#1F4E78' }}>💾 저장 중...</span>}
          </div>
        </div>
        <button className="btn-secondary" onClick={loadChecklist} style={{ fontSize: 12 }}>
          🔄 새로고침
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: 16, alignItems: 'start' }}>
        {/* Left: Tabs + Progress */}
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
            <div style={{ marginBottom: 12, padding: '10px 14px', borderRadius: 6, background: categories[activeCategory].color, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 18 }}>{categories[activeCategory].icon}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{categories[activeCategory].label}</div>
                <div style={{ fontSize: 11, opacity: 0.85 }}>
                  {filteredItems.length}개 항목 · 필수 {filteredItems.filter(i => i.is_required).length}개
                </div>
              </div>
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#aaa' }}>항목이 없습니다.</div>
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
