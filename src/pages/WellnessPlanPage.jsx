import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  RefreshCw,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  ArrowRight,
  Clock,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useApp } from '../context/AppContext';
import { MOOD_OPTIONS } from '../data/wellnessData';
import { WELLNESS_GOALS, WELLNESS_PREFERENCES } from '../utils/planEngine';
import '../styles/workspace.css';

const CUSTOM_CATEGORIES = [
  'Mindfulness',
  'Journaling',
  'Relaxation',
  'Study / Work Break',
  'Enjoyable Activity',
  'Movement',
];

export default function WellnessPlanPage() {
  const {
    dailyPlan,
    updatePlanSettings,
    regenerateDailyPlan,
    togglePlanItem,
    addCustomPlanItem,
    removePlanItem,
  } = useApp();

  const [customTitle, setCustomTitle] = useState('');
  const [customDuration, setCustomDuration] = useState('10 min');
  const [customCategory, setCustomCategory] = useState('Enjoyable Activity');

  const items = dailyPlan?.items || [];
  const completedCount = items.filter((i) => i.completed).length;
  const progressPct = items.length ? Math.round((completedCount / items.length) * 100) : 0;

  const selectedMood = dailyPlan?.moodId || 'calm';
  const selectedGoals = dailyPlan?.goals || ['stress'];
  const selectedPrefs = dailyPlan?.preferences || ['quiet'];

  const toggleGoal = (goalId) => {
    const next = selectedGoals.includes(goalId)
      ? selectedGoals.length > 1
        ? selectedGoals.filter((g) => g !== goalId)
        : selectedGoals
      : [...selectedGoals, goalId];
    updatePlanSettings({ moodId: selectedMood, goals: next, preferences: selectedPrefs });
  };

  const togglePref = (prefId) => {
    const next = selectedPrefs.includes(prefId)
      ? selectedPrefs.length > 1
        ? selectedPrefs.filter((p) => p !== prefId)
        : selectedPrefs
      : [...selectedPrefs, prefId];
    updatePlanSettings({ moodId: selectedMood, goals: selectedGoals, preferences: next });
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    addCustomPlanItem({
      title: customTitle,
      duration: customDuration,
      category: customCategory,
    });
    setCustomTitle('');
  };

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 8 }}>
            <CalendarCheck size={13} /> Gentle Daily Structure
          </span>
          <h1 className="page-title">My Daily Wellness Plan</h1>
          <p className="page-subtitle">
            Optional daily activities shaped around your mood, goals, and preferences. Check off
            what feels helpful, skip what doesn&apos;t, or add your own.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => regenerateDailyPlan()}
        >
          <RefreshCw size={16} />
          Regenerate Plan
        </button>
      </div>

      {/* Progress Bar */}
      <div className="card card-wash" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>
            Today&apos;s Progress: {completedCount} of {items.length} completed
          </div>
          <span className="badge badge-sage" style={{ backgroundColor: 'var(--bg-surface)' }}>
            {progressPct}%
          </span>
        </div>

        <div
          style={{
            height: 10,
            borderRadius: 99,
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              backgroundColor: 'var(--sage)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Plan Preferences & Custom Activity Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <h2 style={{ fontSize: '1.22rem', marginBottom: 12 }}>Personalize Your Plan</h2>

            <div className="field" style={{ marginBottom: 16 }}>
              <span className="field-label">Current Mood Focus</span>
              <div className="tag-row">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`tag-pill ${selectedMood === m.id ? 'active' : ''}`}
                    onClick={() =>
                      updatePlanSettings({
                        moodId: m.id,
                        goals: selectedGoals,
                        preferences: selectedPrefs,
                      })
                    }
                  >
                    {m.emoji} {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <span className="field-label">Wellness Goals</span>
              <div className="tag-row">
                {WELLNESS_GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`tag-pill ${selectedGoals.includes(g.id) ? 'active' : ''}`}
                    onClick={() => toggleGoal(g.id)}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <span className="field-label">Personal Preferences</span>
              <div className="tag-row">
                {WELLNESS_PREFERENCES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`tag-pill ${selectedPrefs.includes(p.id) ? 'active' : ''}`}
                    onClick={() => togglePref(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form className="card" onSubmit={handleAddCustom}>
            <h2 style={{ fontSize: '1.22rem', marginBottom: 10 }}>Add Custom Activity</h2>
            <div className="field" style={{ marginBottom: 12 }}>
              <label className="field-label" htmlFor="custom-plan-title">
                Activity Name
              </label>
              <input
                id="custom-plan-title"
                type="text"
                className="input"
                placeholder="e.g., Listen to one favorite calm song"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <div className="field">
                <label className="field-label" htmlFor="custom-plan-duration">
                  Duration
                </label>
                <input
                  id="custom-plan-duration"
                  type="text"
                  className="input"
                  placeholder="10 min"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="custom-plan-category">
                  Category
                </label>
                <select
                  id="custom-plan-category"
                  className="select"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                >
                  {CUSTOM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>
              <Plus size={16} />
              Add Activity to Plan
            </button>
          </form>
        </div>

        {/* Right: Checklist of Today's Activities */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
            Today&apos;s Checklist ({items.length})
          </h2>

          {items.length === 0 ? (
            <div
              style={{
                padding: 28,
                textAlign: 'center',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-page)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--ink-muted)',
              }}
            >
              <p style={{ marginBottom: 12 }}>No activities in today&apos;s plan yet.</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => regenerateDailyPlan()}>
                Generate Daily Plan
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: 15,
                    borderRadius: 'var(--radius-md)',
                    border: item.completed
                      ? '1px solid var(--sage)'
                      : '1px solid var(--border-hairline)',
                    backgroundColor: item.completed ? 'var(--sage-wash)' : 'var(--bg-page)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 10,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => togglePlanItem(item.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: 'var(--ink-primary)',
                        flex: 1,
                      }}
                    >
                      {item.completed ? (
                        <CheckSquare size={20} color="var(--sage)" style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Square size={20} color="var(--ink-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                      )}
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.96rem',
                            textDecoration: item.completed ? 'line-through' : 'none',
                            color: item.completed ? 'var(--ink-muted)' : 'var(--ink-primary)',
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                          <span className="badge badge-neutral">{item.category}</span>
                          <span className="badge badge-sage">
                            <Clock size={12} /> {item.duration}
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className="btn btn-danger-soft btn-sm"
                      onClick={() => removePlanItem(item.id)}
                      aria-label="Remove activity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {item.route && (
                    <div style={{ paddingLeft: 30 }}>
                      <Link to={item.route} className="btn btn-outline btn-sm">
                        {item.routeLabel || 'Open tool'}
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
