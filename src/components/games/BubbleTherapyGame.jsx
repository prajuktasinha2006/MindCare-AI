import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';

function playPopSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  } catch {
    // ignore audio restrictions
  }
}

function makeBubbles(count = 12) {
  return Array.from({ length: count }, (_, idx) => ({
    id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
    size: 46 + (idx % 4) * 12,
    left: 8 + ((idx * 17) % 80),
    top: 12 + ((idx * 23) % 70),
    popped: false,
  }));
}

export default function BubbleTherapyGame({ onSessionSaved }) {
  const { showToast } = useApp();
  const [bubbles, setBubbles] = useState(() => makeBubbles(12));
  const [poppedCount, setPoppedCount] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [saving, setSaving] = useState(false);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const handlePop = (id) => {
    if (soundRef.current) playPopSound();
    setPoppedCount((c) => c + 1);
    setBubbles((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, popped: true } : b));
      const remaining = next.filter((b) => !b.popped).length;
      if (remaining <= 2) {
        return makeBubbles(12);
      }
      return next;
    });
  };

  const handleReset = () => {
    setBubbles(makeBubbles(12));
    setPoppedCount(0);
    setSeconds(0);
  };

  const handleSave = async () => {
    if (poppedCount === 0) {
      showToast('Pop at least one bubble before saving your session.');
      return;
    }
    setSaving(true);
    try {
      await onSessionSaved({
        gameId: 'bubble',
        level: 1,
        score: poppedCount * 10,
        moves: poppedCount,
        durationSeconds: seconds,
        completed: true,
      });
      handleReset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 6 }}>
            Calm &amp; Focus • No API Key Required
          </span>
          <h2 style={{ fontSize: '1.35rem' }}>Bubble Therapy</h2>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSoundOn((s) => !s)}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {soundOn ? 'Sound On' : 'Muted'}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleReset}>
            <RotateCcw size={15} />
            Reset
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={15} />
            {saving ? 'Saving...' : 'Save Session'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 18, marginBottom: 14, fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
        <span>
          Popped: <strong style={{ color: 'var(--ink-primary)' }}>{poppedCount}</strong>
        </span>
        <span>
          Time: <strong style={{ color: 'var(--ink-primary)' }}>{seconds}s</strong>
        </span>
      </div>

      <div
        style={{
          position: 'relative',
          height: 300,
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-hairline)',
          backgroundColor: 'var(--sage-wash)',
          overflow: 'hidden',
        }}
      >
        {bubbles.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => !b.popped && handlePop(b.id)}
            aria-label="Pop calming bubble"
            style={{
              position: 'absolute',
              left: `${b.left}%`,
              top: `${b.top}%`,
              width: b.size,
              height: b.size,
              borderRadius: '50%',
              border: '1.5px solid var(--sage)',
              backgroundColor: 'var(--bg-surface)',
              opacity: b.popped ? 0 : 0.9,
              transform: b.popped ? 'scale(1.35)' : 'scale(1)',
              transition: 'transform 0.22s ease, opacity 0.22s ease',
              cursor: b.popped ? 'default' : 'pointer',
              pointerEvents: b.popped ? 'none' : 'auto',
            }}
          />
        ))}
      </div>
    </div>
  );
}
