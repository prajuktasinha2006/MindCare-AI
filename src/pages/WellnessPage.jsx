import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, CheckCircle2, ArrowRight } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useApp } from '../context/AppContext';
import { MOOD_OPTIONS } from '../data/wellnessData';

const CATEGORIES = [
  'All',
  'Favorites',
  'Grounding',
  'Reflection',
  'Mindfulness',
  'Body Care',
  'Movement',
  'Connection',
  'Sleep',
  'Gratitude',
];

export default function WellnessPage() {
  const {
    moods,
    wellnessActivities,
    completedWellness,
    savedWellness,
    toggleCompletedWellness,
    toggleSavedWellness,
  } = useApp();

  const [category, setCategory] = useState('All');

  const latestMood = moods[0];
  const latestMoodMeta = MOOD_OPTIONS.find((m) => m.id === latestMood?.moodId);

  const personalized = latestMood
    ? wellnessActivities.filter((a) => a.moods.includes(latestMood.moodId))
    : wellnessActivities.slice(0, 3);

  const filtered = wellnessActivities.filter((item) => {
    if (category === 'All') return true;
    if (category === 'Favorites') return savedWellness.includes(item.id);
    return item.category === category;
  });

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <span className="badge badge-clay" style={{ marginBottom: 8 }}>
            <Sparkles size={13} /> Gentle Self-Care
          </span>
          <h1 className="page-title">Daily Wellness Ideas</h1>
          <p className="page-subtitle">
            Small, low-pressure practices matched to how you have been feeling. Pick just one
            tiny step.
          </p>
        </div>

        <div className="card" style={{ padding: '10px 16px' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
            Practiced Today
          </div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: 'var(--sage)' }}>
            {completedWellness.length} / {wellnessActivities.length}
          </div>
        </div>
      </div>

      {/* Mood-based personalization banner */}
      <div className="card card-wash" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>
              {latestMoodMeta
                ? `Picked for your ${latestMoodMeta.emoji} ${latestMoodMeta.label} mood`
                : 'Recommended Starter Practices'}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
              {latestMoodMeta
                ? 'Based on your latest check-in, these gentle exercises may feel supportive.'
                : 'Log a daily mood check-in to tailor suggestions automatically.'}
            </p>
          </div>
          <Link to="/mood" className="btn btn-outline btn-sm">
            Update Mood Check-In
          </Link>
        </div>

        <div className="grid-3">
          {personalized.slice(0, 3).map((act) => {
            const done = completedWellness.includes(act.id);
            return (
              <div
                key={`p-${act.id}`}
                className="card"
                style={{
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="badge badge-neutral">{act.duration}</span>
                    <span className="badge badge-sage">{act.category}</span>
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>{act.title}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                    {act.description}
                  </p>
                </div>

                {act.actionType === 'route' ? (
                  <Link to={act.actionTarget} className="btn btn-primary btn-sm">
                    {act.actionLabel}
                    <ArrowRight size={14} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`btn btn-sm ${done ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => toggleCompletedWellness(act.id)}
                  >
                    <CheckCircle2 size={15} />
                    {done ? 'Practiced' : act.actionLabel}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Filter */}
      <div className="tag-row" style={{ marginBottom: 20 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`tag-pill ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Full Wellness Catalog */}
      <div className="grid-2">
        {filtered.map((item) => {
          const isDone = completedWellness.includes(item.id);
          const isSaved = savedWellness.includes(item.id);
          return (
            <div
              key={item.id}
              className="card card-hover"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span className="badge badge-sage">{item.category}</span>
                    <span className="badge badge-neutral">{item.duration}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => toggleSavedWellness(item.id)}
                    aria-label={isSaved ? 'Remove favorite' : 'Save favorite'}
                    style={{ padding: '6px 10px' }}
                  >
                    <Heart
                      size={15}
                      fill={isSaved ? 'var(--clay)' : 'none'}
                      color={isSaved ? 'var(--clay)' : 'var(--ink-muted)'}
                    />
                  </button>
                </div>

                <h3 style={{ fontSize: '1.15rem', marginBottom: 6 }}>{item.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>{item.description}</p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${isDone ? 'btn-secondary' : 'btn-outline'}`}
                  onClick={() => toggleCompletedWellness(item.id)}
                >
                  <CheckCircle2 size={15} />
                  {isDone ? 'Completed' : 'Mark Practiced'}
                </button>
                {item.actionType === 'route' && (
                  <Link to={item.actionTarget} className="btn btn-primary btn-sm">
                    {item.actionLabel}
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AppLayout>
  );
}
