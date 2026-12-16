import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  LifeBuoy,
  Lock,
  MessageCircleHeart,
  ShieldCheck,
  SmilePlus,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import BrandLogo from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { MOOD_OPTIONS } from '../data/wellnessData';
import '../styles/landing.css';

const FEATURES = [
  {
    icon: SmilePlus,
    title: 'Daily Emoji Mood Tracker',
    desc: 'Check in with one tap using expressive moods, intensity levels, and life-context tags to spot gentle 7-day patterns.',
  },
  {
    icon: MessageCircleHeart,
    title: 'Supportive AI Chat (Demo)',
    desc: 'A clearly-labelled simulated support companion offering empathetic reflections, grounding prompts, and crisis safety routing.',
  },
  {
    icon: Sparkles,
    title: 'Personalized Wellness Ideas',
    desc: 'Get tailored, low-pressure micro-activities matched to how you feel today, from quick grounding resets to restful sleep cues.',
  },
  {
    icon: LifeBuoy,
    title: 'Professional & Crisis Support',
    desc: 'Always-accessible India and international helplines, 5-4-3-2-1 panic grounding, and clear guidance on reaching licensed care.',
    isCrisis: true,
  },
];

export default function LandingPage() {
  const { user, loginDemo, isSyncing } = useApp();
  const navigate = useNavigate();
  const [pickedMood, setPickedMood] = useState(null);

  const todayStamp = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const handleOpenDemo = async () => {
    if (!user) {
      const res = await loginDemo();
      if (!res?.ok) return;
    }
    navigate('/dashboard');
  };

  const handleEmojiTry = async (moodId) => {
    setPickedMood(moodId);
    if (!user) {
      const res = await loginDemo();
      if (!res?.ok) return;
    }
    navigate(`/mood?pick=${moodId}`);
  };

  return (
    <div>
      <Navbar />

      {/* Compact Editorial Hero */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="animate-fade-up">
            <div className="hero-eyebrow">
              <span>Private wellness companion</span>
            </div>

            <h1 className="hero-title">
              Take a quiet minute
              <br />
              for yourself.
            </h1>

            <p className="hero-desc">
              MindCare AI brings together daily mood check-ins, personalized wellness ideas, and a
              clearly-labelled demo support chat to help you pause, reflect, and find professional
              help whenever you need it.
            </p>

            <div className="hero-actions">
              {user ? (
                <Link to="/dashboard" className="btn btn-primary btn-lg">
                  Open your dashboard
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    className="btn btn-primary btn-lg"
                    disabled={isSyncing}
                  >
                    {isSyncing ? 'Opening demo...' : 'Try demo account'}
                    <ArrowRight size={17} />
                  </button>
                  <Link to="/register" className="btn btn-outline btn-lg">
                    Create local account
                  </Link>
                </>
              )}
              <Link to="/support" className="btn btn-danger-soft btn-lg">
                <LifeBuoy size={17} />
                Crisis &amp; Help
              </Link>
            </div>

            <div className="hero-note-row">
              <span className="hero-note-item">
                <Lock size={14} color="var(--sage)" />
                Stored only in your browser
              </span>
              <span className="hero-note-item">
                <ShieldCheck size={14} color="var(--clay)" />
                Not a medical or diagnostic tool
              </span>
            </div>
          </div>

          {/* Right: Today's Check-In Mood Selector + Demo AI Companion Preview */}
          <div className="checkin-sheet animate-fade-up">
            <div className="checkin-sheet-top">
              <div>
                <div className="journal-date-stamp">{todayStamp}</div>
                <h2 style={{ fontSize: '1.35rem', marginTop: 4 }}>Today&apos;s Check-In</h2>
              </div>
              <span className="badge badge-sage">1-Tap Start</span>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--ink-muted)' }}>
              Tap how you are arriving right now to step straight into your check-in page:
            </p>

            <div className="checkin-emoji-grid">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.id}
                  type="button"
                  className={`checkin-emoji-btn ${pickedMood === mood.id ? 'selected' : ''}`}
                  onClick={() => handleEmojiTry(mood.id)}
                >
                  <span style={{ fontSize: '1.65rem', lineHeight: 1 }}>{mood.emoji}</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{mood.label}</span>
                </button>
              ))}
            </div>

            <div
              style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--sage-wash)',
                border: '1px solid var(--border-hairline)',
                fontSize: '0.88rem',
                color: 'var(--ink-primary)',
              }}
            >
              <strong style={{ color: 'var(--sage)', display: 'block', marginBottom: 4 }}>
                MindCare Demo AI Companion:
              </strong>
              &ldquo;Thanks for checking in with yourself today. Would you like to log a quick
              mood note or look through a calm wellness idea?&rdquo;
            </div>
          </div>
        </div>
      </section>

      {/* Symmetrical 2x2 Features Section */}
      <section id="features" className="editorial-section">
        <div className="container">
          <div style={{ maxWidth: 560, marginBottom: 28 }}>
            <span className="badge badge-neutral" style={{ marginBottom: 10 }}>
              Core toolkit
            </span>
            <h2 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.05rem)', marginBottom: 8 }}>
              Calm tools for everyday check-ins,
              <br />
              kept simple on purpose.
            </h2>
            <p style={{ color: 'var(--ink-muted)' }}>
              Four focused tools that work gently together without noisy feeds or clinical scores.
            </p>
          </div>

          <div className="grid-2">
            {FEATURES.map(({ icon: Icon, title, desc, isCrisis }) => (
              <div key={title} className="card card-hover">
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: isCrisis ? 'var(--crisis-wash)' : 'var(--sage-wash)',
                    color: isCrisis ? 'var(--crisis)' : 'var(--sage)',
                    border: '1px solid var(--border-hairline)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: '1.22rem', marginBottom: 6 }}>{title}</h3>
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.93rem' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy & How It Works */}
      <section id="privacy" className="editorial-section">
        <div className="container asymmetric-grid">
          <div className="card card-clay">
            <span className="badge badge-clay" style={{ marginBottom: 10 }}>
              <Lock size={13} /> Privacy by design
            </span>
            <h2 style={{ fontSize: '1.45rem', marginBottom: 10 }}>
              Your mood check-ins and chat stay strictly private on your device
            </h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.94rem', marginBottom: 16 }}>
              Personal reflections belong to you. MindCare AI stores your mood logs and chat
              history inside your own browser scoped to your account, with zero external tracking.
            </p>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: '0 0 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
                fontSize: '0.92rem',
                color: 'var(--ink-primary)',
              }}
            >
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} color="var(--sage)" /> Per-user isolated mood logs and
                chat history
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} color="var(--sage)" /> One-click Privacy Shield blur for
                mood notes
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} color="var(--sage)" /> Instant &ldquo;Clear All Data&rdquo;
                button anytime
              </li>
            </ul>
            <button type="button" onClick={handleOpenDemo} className="btn btn-clay btn-sm">
              Explore demo workspace
            </button>
          </div>

          <div id="how-it-works">
            <span className="badge badge-sage" style={{ marginBottom: 10 }}>
              How It Works
            </span>
            <h2 style={{ fontSize: '1.45rem', marginBottom: 12 }}>
              Start checking in within a minute.
            </h2>

            <div className="notebook-list" style={{ marginTop: 10 }}>
              <div className="notebook-row">
                <span className="notebook-index">01</span>
                <div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: 4 }}>Sign In or Try Demo</h3>
                  <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                    Create a private local account or open the demo workspace to see sample 7-day
                    mood trends right away.
                  </p>
                </div>
              </div>

              <div className="notebook-row">
                <span className="notebook-index">02</span>
                <div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: 4 }}>Check In &amp; Reflect</h3>
                  <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                    Log your mood with emojis or chat with the supportive AI companion whenever you
                    need a quiet check-in.
                  </p>
                </div>
              </div>

              <div className="notebook-row">
                <span className="notebook-index">03</span>
                <div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: 4 }}>Find Gentle Guidance</h3>
                  <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                    Explore personalized wellness ideas or reach 24/7 India and international
                    helplines like Tele-MANAS (14416).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="landing-footer">
        <div className="container footer-grid">
          <BrandLogo compact />
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
            MindCare AI is a supportive wellness companion. It does not diagnose or treat medical
            conditions.
          </p>
          <div style={{ display: 'flex', gap: 18, fontSize: '0.88rem', fontWeight: 600 }}>
            <Link to="/login" className="nav-link">
              Sign in
            </Link>
            <Link to="/register" className="nav-link">
              Register
            </Link>
            <Link to="/support" className="nav-link nav-link-crisis">
              Crisis &amp; Help
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
