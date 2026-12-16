import React from 'react';
import { Link } from 'react-router-dom';
import {
  SmilePlus,
  MessageCircleHeart,
  BookHeart,
  Wind,
  CalendarCheck,
  Sparkles,
  LifeBuoy,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import EmotionalInsightsSection from '../components/EmotionalInsightsSection';
import PageLoader from '../components/PageLoader';
import { useApp } from '../context/AppContext';
import { MOOD_OPTIONS } from '../data/wellnessData';
import '../styles/workspace.css';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const {
    user,
    isSyncing,
    backendError,
    moods,
    journals,
    wellnessActivities,
    completedWellness,
    dailyPlan,
    privacyBlur,
    setPrivacyBlur,
    loadDemoSampleData,
    wipePersonalData,
    showToast,
  } = useApp();

  const firstName = user?.name?.split(' ')[0] || 'Friend';
  const latestMood = moods[0];
  const latestMoodMeta = MOOD_OPTIONS.find((m) => m.id === latestMood?.moodId);
  const recentSeven = [...moods].slice(0, 7).reverse();

  const planItems = dailyPlan?.items || [];
  const planDone = planItems.filter((i) => i.completed).length;

  const todayStamp = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const suggestedActivity =
    wellnessActivities.find((a) =>
      latestMood ? a.moods.includes(latestMood.moodId) : a.id === 'w1'
    ) || wellnessActivities[0];

  const handleClearAllData = () => {
    if (
      window.confirm(
        'Clear all your personal mood logs, journal entries, daily plan, and chat messages from this browser? This cannot be undone.'
      )
    ) {
      wipePersonalData();
    }
  };

  return (
    <AppLayout>
      {isSyncing && <PageLoader fullScreen={false} message="Syncing with PostgreSQL..." />}
      {backendError && (
        <div className="notice-banner notice-amber" style={{ marginBottom: 18 }}>
          <strong>Backend / PostgreSQL Notice:</strong> {backendError}
        </div>
      )}
      <div className="page-header">
        <div>
          <div className="journal-date-stamp" style={{ marginBottom: 6 }}>
            {todayStamp} • {user?.isDemo ? 'Demo Workspace' : 'Private Workspace'}
          </div>
          <h1 className="page-title">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="page-subtitle">
            Take one gentle step at a time. Your mood logs, journal, and wellness plan stay on your
            device.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <Link to="/mood" className="btn btn-primary">
            <SmilePlus size={16} />
            Check In Mood
          </Link>
          <Link to="/calm" className="btn btn-secondary">
            <Wind size={16} />
            Calm Space
          </Link>
          <Link to="/chat" className="btn btn-outline">
            <MessageCircleHeart size={16} />
            Demo AI Chat
          </Link>
        </div>
      </div>

      {/* 4-Column Summary Stats */}
      <div className="grid-4" style={{ marginBottom: 22 }}>
        <div className="card stat-card">
          <span className="stat-label">Latest Mood</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 2 }}>
            <span style={{ fontSize: '1.75rem' }}>
              {latestMoodMeta ? latestMoodMeta.emoji : '🌿'}
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                {latestMoodMeta ? latestMoodMeta.label : 'No check-in yet'}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {latestMood
                  ? new Date(latestMood.createdAt).toLocaleDateString()
                  : 'Tap Check In Mood'}
              </div>
            </div>
          </div>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Mood Check-Ins</span>
          <div className="stat-value">{moods.length}</div>
          <Link to="/mood" style={{ fontSize: '0.84rem', color: 'var(--sage)', fontWeight: 600 }}>
            View mood history →
          </Link>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Private Journal</span>
          <div className="stat-value">{journals.length}</div>
          <Link to="/journal" style={{ fontSize: '0.84rem', color: 'var(--sage)', fontWeight: 600 }}>
            Open My Private Journal →
          </Link>
        </div>

        <div className="card stat-card">
          <span className="stat-label">Daily Plan Progress</span>
          <div className="stat-value">
            {planDone}/{planItems.length}
          </div>
          <Link to="/plan" style={{ fontSize: '0.84rem', color: 'var(--sage)', fontWeight: 600 }}>
            My Daily Wellness Plan →
          </Link>
        </div>
      </div>

      {/* 7-Day Trend + Suggested Activity */}
      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6,
            }}
          >
            <h2 style={{ fontSize: '1.25rem' }}>7-Day Mood Trend</h2>
            <Link to="/mood" className="btn btn-secondary btn-sm">
              Log Mood
            </Link>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
            Your latest {recentSeven.length || 0} check-ins (personal reflection only, not a
            clinical score).
          </p>

          {recentSeven.length === 0 ? (
            <div
              style={{
                padding: '32px 16px',
                textAlign: 'center',
                color: 'var(--ink-muted)',
                backgroundColor: 'var(--bg-page)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 'var(--radius-md)',
                marginTop: 14,
              }}
            >
              <p style={{ marginBottom: 10 }}>No mood entries yet.</p>
              <Link to="/mood" className="btn btn-primary btn-sm">
                Record First Mood
              </Link>
            </div>
          ) : (
            <div className="mood-chart">
              {recentSeven.map((entry) => {
                const meta = MOOD_OPTIONS.find((m) => m.id === entry.moodId) || MOOD_OPTIONS[2];
                const pct = Math.max(20, Math.min(100, (meta.score / 5) * 100));
                return (
                  <div key={entry.id} className="mood-bar-col">
                    <span title={`${meta.label} (${entry.intensity}/5)`}>{meta.emoji}</span>
                    <div className="mood-bar-track">
                      <div
                        className="mood-bar-fill"
                        style={{ height: `${pct}%` }}
                        title={`${meta.label}`}
                      />
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                      {new Date(entry.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="card card-wash"
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div>
            <span className="badge badge-clay" style={{ marginBottom: 10 }}>
              <Sparkles size={13} /> A small idea for right now
            </span>
            <h2 style={{ fontSize: '1.35rem', marginBottom: 8 }}>{suggestedActivity.title}</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.93rem', marginBottom: 14 }}>
              {suggestedActivity.description}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
              <span className="badge badge-neutral">{suggestedActivity.category}</span>
              <span className="badge badge-sage">{suggestedActivity.duration}</span>
              <span className="badge badge-neutral">{completedWellness.length} practiced</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {suggestedActivity.actionType === 'route' ? (
              <Link to={suggestedActivity.actionTarget} className="btn btn-primary">
                {suggestedActivity.actionLabel}
                <ArrowRight size={15} />
              </Link>
            ) : (
              <Link to="/wellness" className="btn btn-primary">
                Open Wellness Ideas
                <ArrowRight size={15} />
              </Link>
            )}
            <Link to="/plan" className="btn btn-outline">
              <CalendarCheck size={15} />
              My Daily Plan
            </Link>
          </div>
        </div>
      </div>

      {/* NEW SECTION: AI-Powered Emotional Pattern Detection */}
      <EmotionalInsightsSection />

      {/* Bottom Row: Latest Private Note (with Privacy Shield) + Quick Shortcuts & Data Controls */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="journal-sheet">
          <div className="journal-sheet-header">
            <div>
              <div className="journal-date-stamp">
                {journals[0]
                  ? new Date(journals[0].createdAt).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })
                  : latestMood
                  ? new Date(latestMood.createdAt).toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })
                  : todayStamp}
              </div>
              <h2 style={{ fontSize: '1.22rem', marginTop: 2 }}>
                {journals[0] ? 'Latest Private Journal' : 'Latest Mood Note'}
              </h2>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setPrivacyBlur((p) => !p);
                showToast(privacyBlur ? 'Privacy Shield OFF' : 'Privacy Shield ON: blurred');
              }}
            >
              {privacyBlur ? <Eye size={15} /> : <EyeOff size={15} />}
              {privacyBlur ? 'Show Note' : 'Privacy Shield'}
            </button>
          </div>

          {journals[0] ? (
            <div className={privacyBlur ? 'privacy-blur' : ''}>
              <h3 style={{ fontSize: '1.12rem', marginBottom: 8 }}>{journals[0].title}</h3>
              <p className="journal-ruled-body" style={{ color: 'var(--ink-muted)', marginBottom: 16 }}>
                {journals[0].content.slice(0, 180)}
                {journals[0].content.length > 180 ? '...' : ''}
              </p>
              <Link to="/journal" className="btn btn-outline btn-sm">
                <BookHeart size={15} />
                Open My Private Journal
              </Link>
            </div>
          ) : latestMood ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: '1.5rem' }}>{latestMoodMeta?.emoji || '🙂'}</span>
                <strong>{latestMoodMeta?.label || 'Check-in'}</strong>
                <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  • Intensity {latestMood.intensity}/5
                </span>
              </div>
              <p
                className={`journal-ruled-body ${privacyBlur ? 'privacy-blur' : ''}`}
                style={{ color: 'var(--ink-muted)', marginBottom: 16 }}
              >
                {latestMood.note || 'No written note added for this check-in.'}
              </p>
              <Link to="/journal" className="btn btn-outline btn-sm">
                <BookHeart size={15} />
                Write in Private Journal
              </Link>
            </div>
          ) : (
            <div style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
              <p style={{ marginBottom: 14 }}>
                Check in with how you feel or write a private page whenever you want a quiet pause.
              </p>
              <Link to="/journal" className="btn btn-primary btn-sm">
                Open My Private Journal
              </Link>
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.22rem', marginBottom: 14 }}>Quick Shortcuts &amp; Data</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <Link to="/journal" className="btn btn-outline btn-sm" style={{ justifyContent: 'flex-start' }}>
              <BookHeart size={15} /> Private Journal
            </Link>
            <Link to="/calm" className="btn btn-secondary btn-sm" style={{ justifyContent: 'flex-start' }}>
              <Wind size={15} /> Calm Space
            </Link>
            <Link to="/plan" className="btn btn-outline btn-sm" style={{ justifyContent: 'flex-start' }}>
              <CalendarCheck size={15} /> Daily Plan
            </Link>
            <Link to="/chat" className="btn btn-outline btn-sm" style={{ justifyContent: 'flex-start' }}>
              <MessageCircleHeart size={15} /> Demo AI Chat
            </Link>
            <Link to="/wellness" className="btn btn-outline btn-sm" style={{ justifyContent: 'flex-start' }}>
              <CheckCircle2 size={15} /> Wellness Ideas
            </Link>
            <Link to="/support" className="btn btn-danger-soft btn-sm" style={{ justifyContent: 'flex-start' }}>
              <LifeBuoy size={15} /> Crisis &amp; Help
            </Link>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              paddingTop: 14,
              borderTop: '1px solid var(--border-hairline)',
              fontSize: '0.84rem',
              color: 'var(--ink-muted)',
            }}
          >
            <span>Stored privately in your browser only.</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                onClick={loadDemoSampleData}
                className="btn btn-clay btn-sm"
              >
                <Sparkles size={14} />
                Load 7-Day Demo Data
              </button>
              <button
                type="button"
                onClick={handleClearAllData}
                className="btn btn-danger-soft btn-sm"
              >
                <Trash2 size={14} />
                Clear My Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
