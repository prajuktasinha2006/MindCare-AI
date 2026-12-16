import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Trash2, ShieldCheck, CalendarDays, Sparkles } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useApp } from '../context/AppContext';
import { MOOD_OPTIONS, MOOD_TAGS } from '../data/wellnessData';
import '../styles/workspace.css';

export default function MoodTrackerPage() {
  const { moods, addMood, deleteMood, privacyBlur } = useApp();
  const [searchParams] = useSearchParams();

  const [selectedMood, setSelectedMood] = useState('calm');
  const [intensity, setIntensity] = useState(3);
  const [selectedTags, setSelectedTags] = useState([]);
  const [note, setNote] = useState('');
  const [filterMood, setFilterMood] = useState('all');

  useEffect(() => {
    const picked = searchParams.get('pick');
    if (picked && MOOD_OPTIONS.some((m) => m.id === picked)) {
      setSelectedMood(picked);
    }
  }, [searchParams]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const created = await addMood({
      moodId: selectedMood,
      intensity,
      tags: selectedTags,
      note,
    });
    if (created) {
      setNote('');
      setSelectedTags([]);
      setIntensity(3);
    }
  };

  const filteredMoods =
    filterMood === 'all' ? moods : moods.filter((m) => m.moodId === filterMood);

  const avgScore = moods.length
    ? (
        moods.reduce((sum, item) => {
          const meta = MOOD_OPTIONS.find((o) => o.id === item.moodId);
          return sum + (meta ? meta.score : 3);
        }, 0) / moods.length
      ).toFixed(1)
    : null;

  const activeMoodMeta = MOOD_OPTIONS.find((m) => m.id === selectedMood);

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 8 }}>
            <ShieldCheck size={13} /> Private Daily Check-In
          </span>
          <h1 className="page-title">Daily Mood Check-In</h1>
          <p className="page-subtitle">
            Notice how you feel without judgment. Tracking helps spot patterns, and never diagnoses.
          </p>
        </div>
        {avgScore && (
          <div className="card" style={{ padding: '12px 18px' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
              Check-In Average
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: 'var(--sage)' }}>
              {avgScore} / 5.0
            </div>
          </div>
        )}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Log Mood Form */}
        <form className="card" onSubmit={handleSave}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 6 }}>How are you feeling right now?</h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', marginBottom: 16 }}>
            Tap an emoji that fits this moment.
          </p>

          <div className="mood-grid" style={{ marginBottom: 16 }}>
            {MOOD_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`mood-btn ${selectedMood === option.id ? 'selected' : ''}`}
                onClick={() => setSelectedMood(option.id)}
              >
                <span className="mood-emoji">{option.emoji}</span>
                <span className="mood-name">{option.label}</span>
              </button>
            ))}
          </div>

          {activeMoodMeta && (
            <div
              style={{
                padding: '11px 14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--sage-wash)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--ink-primary)',
                fontSize: '0.88rem',
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Sparkles size={15} color="var(--sage)" />
              <span>
                <strong>{activeMoodMeta.label}:</strong> {activeMoodMeta.description}
              </span>
            </div>
          )}

          <div className="field" style={{ marginBottom: 18 }}>
            <label className="field-label" htmlFor="mood-intensity">
              Intensity Level: <strong>{intensity} / 5</strong>
            </label>
            <input
              id="mood-intensity"
              type="range"
              min="1"
              max="5"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              style={{ accentColor: 'var(--sage)', cursor: 'pointer' }}
            />
          </div>

          <div className="field" style={{ marginBottom: 18 }}>
            <span className="field-label">What&apos;s shaping your day? (Optional)</span>
            <div className="tag-row">
              {MOOD_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`tag-pill ${selectedTags.includes(tag) ? 'active' : ''}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginBottom: 18 }}>
            <label className="field-label" htmlFor="mood-note">
              Short Private Note (Optional)
            </label>
            <textarea
              id="mood-note"
              className="textarea"
              placeholder="Any small detail you want to remember about today?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ minHeight: 84 }}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Save Daily Check-In
          </button>
        </form>

        {/* Right: Mood History */}
        <div className="card">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <h2 style={{ fontSize: '1.25rem' }}>Your Mood History ({filteredMoods.length})</h2>
            <select
              className="select"
              style={{ width: 'auto', padding: '7px 12px', fontSize: '0.86rem' }}
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value)}
              aria-label="Filter mood history"
            >
              <option value="all">All Moods</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.emoji} {m.label}
                </option>
              ))}
            </select>
          </div>

          {filteredMoods.length === 0 ? (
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
              No mood check-ins match this filter yet.
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                maxHeight: 540,
                overflowY: 'auto',
              }}
            >
              {filteredMoods.map((entry) => {
                const meta = MOOD_OPTIONS.find((m) => m.id === entry.moodId) || MOOD_OPTIONS[2];
                return (
                  <div
                    key={entry.id}
                    style={{
                      padding: 14,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-hairline)',
                      backgroundColor: 'var(--bg-page)',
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: '1.6rem' }}>{meta.emoji}</span>
                        <div>
                          <div style={{ fontWeight: 700 }}>
                            {meta.label}{' '}
                            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                              • Intensity {entry.intensity}/5
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--ink-muted)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <CalendarDays size={13} />
                            {new Date(entry.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        onClick={() => deleteMood(entry.id)}
                        aria-label="Delete mood entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {entry.tags?.length > 0 && (
                      <div className="tag-row" style={{ marginTop: 10 }}>
                        {entry.tags.map((t) => (
                          <span key={t} className="badge badge-sage" style={{ fontSize: '0.74rem' }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {entry.note && (
                      <p
                        className={privacyBlur ? 'privacy-blur' : ''}
                        style={{
                          marginTop: 10,
                          fontSize: '0.9rem',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        {entry.note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
