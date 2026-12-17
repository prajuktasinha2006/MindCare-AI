import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Music, RefreshCw, Volume2, Square } from 'lucide-react';
import { API_BASE, apiRequest } from '../../utils/api';
import { useApp } from '../../context/AppContext';
import { MOOD_OPTIONS } from '../../data/wellnessData';
import PageLoader from '../PageLoader';

export default function MoodMusicPlayer() {
  const { moods } = useApp();
  const latestMoodId = moods[0]?.moodId || 'calm';

  const [selectedMood, setSelectedMood] = useState(latestMoodId);
  const [musicData, setMusicData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const audioCtxRef = useRef(null);

  const stopAmbientPad = useCallback(() => {
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
    setAmbientPlaying(false);
  }, []);

  const toggleAmbientPad = async () => {
    if (ambientPlaying) {
      stopAmbientPad();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.28, ctx.currentTime);
      master.connect(ctx.destination);

      // Gentle warm chord pad (C4, E4, G4)
      [261.63, 329.63, 392.0].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.connect(master);
        osc.start();
      });

      audioCtxRef.current = ctx;
      setAmbientPlaying(true);
    } catch {
      // ignore audio restrictions
    }
  };

  useEffect(() => () => stopAmbientPad(), [stopAmbientPad]);

  const loadMusic = useCallback(async (moodId) => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/api/games/music?mood=${encodeURIComponent(moodId)}`);
      setMusicData(res);
    } catch (err) {
      setError(err.message || 'Could not load mood music.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMusic(selectedMood);
  }, [selectedMood, loadMusic]);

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
            <Music size={13} /> Mood-Matched Audio •{' '}
            {musicData?.source === 'freesound' ? 'Freesound API' : 'Mood Guide'}
          </span>
          <h2 style={{ fontSize: '1.35rem' }}>Mood Music</h2>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${ambientPlaying ? 'btn-primary' : 'btn-secondary'}`}
            onClick={toggleAmbientPad}
          >
            {ambientPlaying ? <Square size={14} /> : <Volume2 size={15} />}
            {ambientPlaying ? 'Stop Ambient Tone' : 'Play Gentle Ambient Tone'}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => loadMusic(selectedMood)}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh Tracks
          </button>
        </div>
      </div>

      {/* Mood Selector */}
      <div className="field" style={{ marginBottom: 16 }}>
        <span className="field-label">Select how you feel right now:</span>
        <div className="tag-row">
          {MOOD_OPTIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`tag-pill ${selectedMood === m.id ? 'active' : ''}`}
              onClick={() => setSelectedMood(m.id)}
            >
              {m.emoji} {m.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader fullScreen={false} message="Finding music for your mood..." />
      ) : error ? (
        <div className="notice-banner notice-crisis">{error}</div>
      ) : (
        <>
          {/* Mood & Benefit Explanation */}
          <div
            className="card card-wash"
            style={{ padding: 16, marginBottom: 18, display: 'flex', flexDirection: 'column', gap: 6 }}
          >
            <div>
              <strong>How your mood is right now:</strong> {musicData?.currentMood}
            </div>
            <div style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
              <strong style={{ color: 'var(--sage)' }}>How this music helps:</strong>{' '}
              {musicData?.howItHelps}
            </div>
          </div>

          {musicData?.tracks?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {musicData.tracks.map((track) => (
                <div
                  key={track.id}
                  style={{
                    padding: 14,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-page)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{track.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        By {track.artist} • {track.duration}s
                      </div>
                    </div>
                  </div>
                  <audio
                    controls
                    preload="metadata"
                    src={
                      track.previewUrl.startsWith('http')
                        ? track.previewUrl
                        : `${API_BASE}${track.previewUrl}`
                    }
                    style={{ width: '100%' }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              No Freesound tracks returned for this query right now. Try clicking Refresh Tracks.
            </p>
          )}
        </>
      )}
    </div>
  );
}
