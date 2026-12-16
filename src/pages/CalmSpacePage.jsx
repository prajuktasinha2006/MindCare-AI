import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  Volume2,
  VolumeX,
  CheckCircle2,
  Wind,
  Sparkles,
  CheckSquare,
  Square as SquareIcon,
  RotateCcw,
  Timer,
  SkipForward,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { GROUNDING_STEPS } from '../data/wellnessData';
import { useApp } from '../context/AppContext';
import '../styles/workspace.css';

const BREATHING_PRESETS = [
  {
    id: 'box',
    name: 'Box Breathing (4-4-4-4)',
    subtitle: 'Steady focus & calm',
    description: 'Four equal counts to settle busy thoughts at your own pace.',
    phases: [
      { key: 'inhale', label: 'Inhale gently', seconds: 4, scale: 1.36 },
      { key: 'hold1', label: 'Hold softly', seconds: 4, scale: 1.36 },
      { key: 'exhale', label: 'Exhale slowly', seconds: 4, scale: 0.92 },
      { key: 'hold2', label: 'Rest & settle', seconds: 4, scale: 0.92 },
    ],
  },
  {
    id: '478',
    name: '4-7-8 Relaxing Breath',
    subtitle: 'Unwind & ease restlessness',
    description: 'A longer exhale invites your body to shift into rest mode.',
    phases: [
      { key: 'inhale', label: 'Inhale through nose', seconds: 4, scale: 1.38 },
      { key: 'hold1', label: 'Hold calmly', seconds: 7, scale: 1.38 },
      { key: 'exhale', label: 'Long slow exhale', seconds: 8, scale: 0.9 },
    ],
  },
  {
    id: 'coherent',
    name: 'Gentle 5-5 Rhythm',
    subtitle: 'No breath holds',
    description: 'Smooth equal inhale and exhale, easy to follow anytime.',
    phases: [
      { key: 'inhale', label: 'Breathe in', seconds: 5, scale: 1.34 },
      { key: 'exhale', label: 'Breathe out', seconds: 5, scale: 0.92 },
    ],
  },
];

const MINDFUL_STEPS = [
  {
    title: 'Drop your shoulders',
    prompt: 'Notice if your shoulders are raised toward your ears. Let them settle down gently as you breathe out.',
  },
  {
    title: 'Unclench jaw & hands',
    prompt: 'Soften your jaw, let your tongue rest comfortably, and open your fingers loosely on your lap or desk.',
  },
  {
    title: 'Soften your focus',
    prompt: 'Look slightly away from your screen toward a calm wall, window, or object across the room.',
  },
  {
    title: 'Three quiet breaths',
    prompt: 'Take three slow, unhurried exhales. You can stop or skip anytime. Nothing needs fixing right this second.',
  },
];

function playGentleChime(frequency = 432) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch {
    // Ignore audio restrictions silently
  }
}

export default function CalmSpacePage() {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState('breathing');

  // Breathing State
  const [presetId, setPresetId] = useState('box');
  const [customMinutes, setCustomMinutes] = useState(2);
  const [remainingSec, setRemainingSec] = useState(120);
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'completed'
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseSecLeft, setPhaseSecLeft] = useState(BREATHING_PRESETS[0].phases[0].seconds);
  const [cycles, setCycles] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  // Mindfulness Activity State
  const [mindfulIdx, setMindfulIdx] = useState(0);
  const [mindfulDone, setMindfulDone] = useState(false);

  // Grounding State
  const [checkedSteps, setCheckedSteps] = useState([]);

  // Relaxation Timer State
  const [relaxMinutes, setRelaxMinutes] = useState(5);
  const [relaxLeft, setRelaxLeft] = useState(300);
  const [relaxStatus, setRelaxStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'completed'

  const preset = BREATHING_PRESETS.find((p) => p.id === presetId) || BREATHING_PRESETS[0];
  const currentPhase = preset.phases[phaseIdx] || preset.phases[0];
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const stopBreathing = (minutesOverride = customMinutes, nextPreset = preset) => {
    setStatus('idle');
    setPhaseIdx(0);
    setPhaseSecLeft(nextPreset.phases[0].seconds);
    setRemainingSec(minutesOverride * 60);
    setCycles(0);
  };

  const handleSelectPreset = (id) => {
    const next = BREATHING_PRESETS.find((p) => p.id === id) || BREATHING_PRESETS[0];
    setPresetId(id);
    stopBreathing(customMinutes, next);
  };

  const handleDurationChange = (mins) => {
    const clamped = Math.max(1, Math.min(20, Number(mins) || 1));
    setCustomMinutes(clamped);
    stopBreathing(clamped, preset);
  };

  // Breathing countdown effect
  useEffect(() => {
    if (status !== 'running') return;
    const timer = setInterval(() => {
      setRemainingSec((prevRem) => {
        if (prevRem <= 1) {
          setStatus('completed');
          if (soundRef.current) playGentleChime(528);
          return 0;
        }
        return prevRem - 1;
      });

      setPhaseSecLeft((prevPhaseSec) => {
        if (prevPhaseSec <= 1) {
          setPhaseIdx((prevIdx) => {
            const nextIdx = (prevIdx + 1) % preset.phases.length;
            if (nextIdx === 0) setCycles((c) => c + 1);
            if (soundRef.current) playGentleChime(nextIdx === 0 ? 480 : 396);
            setPhaseSecLeft(preset.phases[nextIdx].seconds);
            return nextIdx;
          });
          return 1;
        }
        return prevPhaseSec - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status, preset]);

  // Relaxation Timer effect
  useEffect(() => {
    if (relaxStatus !== 'running') return;
    const timer = setInterval(() => {
      setRelaxLeft((prev) => {
        if (prev <= 1) {
          setRelaxStatus('completed');
          if (soundRef.current) playGentleChime(528);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [relaxStatus]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const orbScale = status === 'running' ? currentPhase.scale : 1;

  const stopRelaxTimer = (mins = relaxMinutes) => {
    setRelaxStatus('idle');
    setRelaxLeft(mins * 60);
  };

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 8 }}>
            <Wind size={13} /> Quiet Sanctuary
          </span>
          <h1 className="page-title">Calm Space</h1>
          <p className="page-subtitle">
            Take a gentle pause with guided breathing, mindfulness, sensory grounding, or a quiet
            relaxation timer. Skip or stop anytime.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setSoundOn((prev) => !prev)}
        >
          {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          {soundOn ? 'Chime On' : 'Chime Muted'}
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="tag-row" style={{ marginBottom: 22 }}>
        <button
          type="button"
          className={`tag-pill ${activeTab === 'breathing' ? 'active' : ''}`}
          onClick={() => setActiveTab('breathing')}
        >
          Breathing Circle
        </button>
        <button
          type="button"
          className={`tag-pill ${activeTab === 'mindfulness' ? 'active' : ''}`}
          onClick={() => setActiveTab('mindfulness')}
        >
          Mindfulness Reset
        </button>
        <button
          type="button"
          className={`tag-pill ${activeTab === 'grounding' ? 'active' : ''}`}
          onClick={() => setActiveTab('grounding')}
        >
          5-4-3-2-1 Grounding
        </button>
        <button
          type="button"
          className={`tag-pill ${activeTab === 'timer' ? 'active' : ''}`}
          onClick={() => setActiveTab('timer')}
        >
          Relaxation Timer
        </button>
      </div>

      {/* 1. Interactive Breathing Circle */}
      {activeTab === 'breathing' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card breathe-stage">
            <span className="badge badge-neutral" style={{ backgroundColor: 'var(--bg-surface)' }}>
              {preset.name}
            </span>

            <div className="breathe-orb-outer">
              <div
                className="breathe-halo"
                style={{
                  transform: `scale(${orbScale * 1.12})`,
                  transitionDuration: `${currentPhase.seconds > 2 ? 1.2 : 0.6}s`,
                }}
              />
              <div
                className="breathe-orb"
                style={{
                  transform: `scale(${orbScale})`,
                  transitionDuration: `${currentPhase.seconds > 2 ? 1.2 : 0.6}s`,
                }}
              >
                <span className="breathe-phase-text">
                  {status === 'completed'
                    ? 'Complete'
                    : status === 'running'
                    ? currentPhase.label
                    : status === 'paused'
                    ? 'Paused'
                    : 'Ready'}
                </span>
                <span className="breathe-count">
                  {status === 'completed'
                    ? '✓'
                    : status === 'running'
                    ? `${phaseSecLeft}s`
                    : formatTime(remainingSec)}
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 24,
                justifyContent: 'center',
                marginBottom: 18,
                fontSize: '0.92rem',
                color: 'var(--ink-muted)',
              }}
            >
              <div>
                Time Left:{' '}
                <strong style={{ color: 'var(--ink-primary)' }}>{formatTime(remainingSec)}</strong>
              </div>
              <div>
                Cycles: <strong style={{ color: 'var(--ink-primary)' }}>{cycles}</strong>
              </div>
            </div>

            {status === 'completed' && (
              <div
                className="notice-banner notice-info"
                style={{ marginBottom: 16, textAlign: 'left', backgroundColor: 'var(--bg-surface)' }}
              >
                <CheckCircle2 size={18} color="var(--sage)" style={{ flexShrink: 0 }} />
                <div>
                  <strong>Session complete.</strong> Notice how your shoulders and breath feel right
                  now.
                </div>
              </div>
            )}

            {/* Start, Pause, Resume, Stop & Skip */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {status === 'idle' || status === 'completed' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (status === 'completed') {
                      stopBreathing(customMinutes, preset);
                    }
                    setStatus('running');
                  }}
                >
                  <Play size={16} />
                  {status === 'completed' ? 'Start Again' : 'Start'}
                </button>
              ) : status === 'running' ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStatus('paused')}
                >
                  <Pause size={16} />
                  Pause
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setStatus('running')}
                >
                  <Play size={16} />
                  Resume
                </button>
              )}

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => stopBreathing(customMinutes, preset)}
                disabled={status === 'idle'}
              >
                <Square size={15} />
                Stop
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setActiveTab('mindfulness')}
              >
                <SkipForward size={15} />
                Skip to Mindfulness
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Breathing Style</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {BREATHING_PRESETS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPreset(item.id)}
                    style={{
                      textAlign: 'left',
                      padding: 13,
                      borderRadius: 'var(--radius-md)',
                      border:
                        presetId === item.id
                          ? '2px solid var(--sage)'
                          : '1px solid var(--border-hairline)',
                      backgroundColor:
                        presetId === item.id ? 'var(--sage-wash)' : 'var(--bg-page)',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink-primary)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--sage)', fontWeight: 600 }}>
                      {item.subtitle}
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                      {item.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.2rem', marginBottom: 10 }}>Customize Duration</h2>
              <div className="tag-row" style={{ marginBottom: 12 }}>
                {[1, 2, 3, 5].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`tag-pill ${customMinutes === m ? 'active' : ''}`}
                    onClick={() => handleDurationChange(m)}
                  >
                    {m} min
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <label htmlFor="custom-breath-min" style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                  Custom minutes (1–20):
                </label>
                <input
                  id="custom-breath-min"
                  type="number"
                  min="1"
                  max="20"
                  className="input"
                  style={{ width: 88, padding: '7px 10px' }}
                  value={customMinutes}
                  onChange={(e) => handleDurationChange(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Simple Mindfulness Activity */}
      {activeTab === 'mindfulness' && (
        <div className="card card-wash" style={{ maxWidth: 680 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span className="badge badge-clay">
              <Sparkles size={13} /> Quiet Mind &amp; Body Reset
            </span>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
              Step {mindfulIdx + 1} of {MINDFUL_STEPS.length}
            </span>
          </div>

          {mindfulDone ? (
            <div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 8 }}>Reset complete.</h2>
              <p style={{ color: 'var(--ink-muted)', marginBottom: 18 }}>
                Carry that slower pace into whatever comes next today.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setMindfulDone(false);
                  setMindfulIdx(0);
                }}
              >
                <RotateCcw size={15} />
                Practice Again
              </button>
            </div>
          ) : (
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 10 }}>
                {MINDFUL_STEPS[mindfulIdx].title}
              </h2>
              <p style={{ fontSize: '1rem', color: 'var(--ink-primary)', marginBottom: 22 }}>
                {MINDFUL_STEPS[mindfulIdx].prompt}
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={mindfulIdx === 0}
                  onClick={() => setMindfulIdx((i) => Math.max(0, i - 1))}
                >
                  Previous
                </button>
                {mindfulIdx < MINDFUL_STEPS.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setMindfulIdx((i) => i + 1)}
                  >
                    Next Step
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setMindfulDone(true);
                      showToast('Completed Mindfulness Reset');
                    }}
                  >
                    <CheckCircle2 size={16} />
                    Finish Activity
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setActiveTab('grounding')}
                >
                  <SkipForward size={15} />
                  Skip to Grounding
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Grounding Exercise */}
      {activeTab === 'grounding' && (
        <div className="card card-wash" style={{ maxWidth: 720 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ fontSize: '1.35rem' }}>5-4-3-2-1 Sensory Grounding</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setCheckedSteps([])}
              >
                <RotateCcw size={14} />
                Reset
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveTab('timer')}
              >
                <SkipForward size={14} />
                Skip to Timer
              </button>
            </div>
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginBottom: 16 }}>
            Go slowly and tap each sense as you notice what is around you right now:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {GROUNDING_STEPS.map((step) => {
              const checked = checkedSteps.includes(step.count);
              return (
                <button
                  key={step.count}
                  type="button"
                  onClick={() =>
                    setCheckedSteps((prev) =>
                      prev.includes(step.count)
                        ? prev.filter((c) => c !== step.count)
                        : [...prev, step.count]
                    )
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    textAlign: 'left',
                    padding: 13,
                    borderRadius: 'var(--radius-md)',
                    border: checked
                      ? '2px solid var(--sage)'
                      : '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)',
                    cursor: 'pointer',
                  }}
                >
                  {checked ? (
                    <CheckSquare size={18} color="var(--sage)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <SquareIcon size={18} color="var(--ink-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.93rem', color: 'var(--ink-primary)' }}>
                      {step.count}: {step.sense}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
                      {step.prompt}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Calming Relaxation Timer */}
      {activeTab === 'timer' && (
        <div className="card breathe-stage" style={{ maxWidth: 640 }}>
          <span className="badge badge-neutral" style={{ backgroundColor: 'var(--bg-surface)', marginBottom: 12 }}>
            <Timer size={13} /> Quiet Relaxation Timer
          </span>

          <h2 style={{ fontSize: '1.45rem', marginBottom: 6 }}>Unplugged Rest Timer</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', maxWidth: 440, marginBottom: 20 }}>
            Set aside a few quiet minutes away from notifications to close your eyes, stretch, or
            sip tea.
          </p>

          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '3.2rem',
              color: 'var(--sage)',
              lineHeight: 1.1,
              marginBottom: 16,
            }}
          >
            {formatTime(relaxLeft)}
          </div>

          <div
            style={{
              width: '100%',
              maxWidth: 360,
              height: 8,
              borderRadius: 99,
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              overflow: 'hidden',
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: `${Math.round(((relaxMinutes * 60 - relaxLeft) / (relaxMinutes * 60)) * 100)}%`,
                height: '100%',
                backgroundColor: 'var(--sage)',
                transition: 'width 0.4s ease',
              }}
            />
          </div>

          <div className="tag-row" style={{ justifyContent: 'center', marginBottom: 20 }}>
            {[2, 5, 10, 15].map((m) => (
              <button
                key={m}
                type="button"
                className={`tag-pill ${relaxMinutes === m ? 'active' : ''}`}
                onClick={() => {
                  setRelaxMinutes(m);
                  stopRelaxTimer(m);
                }}
              >
                {m} min
              </button>
            ))}
          </div>

          {relaxStatus === 'completed' && (
            <div
              className="notice-banner notice-info"
              style={{ marginBottom: 16, backgroundColor: 'var(--bg-surface)' }}
            >
              <CheckCircle2 size={18} color="var(--sage)" />
              <span>Your quiet relaxation break is complete.</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            {relaxStatus === 'idle' || relaxStatus === 'completed' ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (relaxStatus === 'completed') stopRelaxTimer(relaxMinutes);
                  setRelaxStatus('running');
                }}
              >
                <Play size={16} />
                Start Timer
              </button>
            ) : relaxStatus === 'running' ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setRelaxStatus('paused')}
              >
                <Pause size={16} />
                Pause
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setRelaxStatus('running')}
              >
                <Play size={16} />
                Resume
              </button>
            )}

            <button
              type="button"
              className="btn btn-outline"
              onClick={() => stopRelaxTimer(relaxMinutes)}
              disabled={relaxStatus === 'idle'}
            >
              <Square size={15} />
              Stop
            </button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
