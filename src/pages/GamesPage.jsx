import React, { useCallback, useEffect, useState } from 'react';
import { Gamepad2, Music, Sparkles, Wind } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import PageLoader from '../components/PageLoader';
import BubbleTherapyGame from '../components/games/BubbleTherapyGame';
import FindDifferenceGame from '../components/games/FindDifferenceGame';
import EmojiChaosGame from '../components/games/EmojiChaosGame';
import MoodMusicPlayer from '../components/games/MoodMusicPlayer';
import { apiRequest } from '../utils/api';
import { useApp } from '../context/AppContext';

export default function GamesPage() {
  const { showToast } = useApp();
  const [activeGame, setActiveGame] = useState('bubble');
  const [history, setHistory] = useState([]);
  const [highestLevels, setHighestLevels] = useState({ bubble: 0, difference: 0, emoji: 0 });
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await apiRequest('/api/games/history');
      setHistory(res.sessions || []);
      setHighestLevels(res.highestCompletedLevels || { bubble: 0, difference: 0, emoji: 0 });
    } catch {
      // ignore initial history load error
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleSaveSession = async (payload) => {
    try {
      await apiRequest('/api/games/sessions', {
        method: 'POST',
        body: payload,
      });
      showToast('Game progress saved to PostgreSQL!');
      await loadHistory();
    } catch (err) {
      showToast(err.message || 'Could not save game session');
    }
  };

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 8 }}>
            <Gamepad2 size={13} /> Mindful Play &amp; Focus
          </span>
          <h1 className="page-title">Wellness Games</h1>
          <p className="page-subtitle">
            Take a gentle mental break with calming focus exercises or lighthearted emoji matching.
            All progress is saved in PostgreSQL.
          </p>
        </div>
      </div>

      {/* Categories */}
      <div className="grid-3" style={{ marginBottom: 22 }}>
        <div className="card card-wash">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Wind size={17} color="var(--sage)" />
            <h2 style={{ fontSize: '1.15rem' }}>Calm &amp; Focus</h2>
          </div>
          <div className="tag-row">
            <button
              type="button"
              className={`tag-pill ${activeGame === 'bubble' ? 'active' : ''}`}
              onClick={() => setActiveGame('bubble')}
            >
              Bubble Therapy
            </button>
            <button
              type="button"
              className={`tag-pill ${activeGame === 'difference' ? 'active' : ''}`}
              onClick={() => setActiveGame('difference')}
            >
              Find the Difference (Lvl {highestLevels.difference || 1})
            </button>
          </div>
        </div>

        <div className="card card-clay">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Sparkles size={17} color="var(--clay)" />
            <h2 style={{ fontSize: '1.15rem' }}>Fun &amp; Entertainment</h2>
          </div>
          <div className="tag-row">
            <button
              type="button"
              className={`tag-pill ${activeGame === 'emoji' ? 'active' : ''}`}
              onClick={() => setActiveGame('emoji')}
            >
              Emoji Chaos (Best Lvl {highestLevels.emoji || 1})
            </button>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Music size={17} color="var(--sage)" />
            <h2 style={{ fontSize: '1.15rem' }}>Mood Music</h2>
          </div>
          <div className="tag-row">
            <button
              type="button"
              className={`tag-pill ${activeGame === 'music' ? 'active' : ''}`}
              onClick={() => setActiveGame('music')}
            >
              Open Mood Music Player
            </button>
          </div>
        </div>
      </div>

      {/* Active Game */}
      <div style={{ marginBottom: 24 }}>
        {activeGame === 'bubble' && <BubbleTherapyGame onSessionSaved={handleSaveSession} />}
        {activeGame === 'difference' && <FindDifferenceGame onSessionSaved={handleSaveSession} />}
        {activeGame === 'emoji' && <EmojiChaosGame onSessionSaved={handleSaveSession} />}
        {activeGame === 'music' && <MoodMusicPlayer />}
      </div>

      {/* Saved Game History */}
      <div className="card">
        <h2 style={{ fontSize: '1.22rem', marginBottom: 12 }}>Recent Game History ({history.length})</h2>
        {loadingHistory ? (
          <PageLoader fullScreen={false} message="Loading saved game history..." />
        ) : history.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
            Play any game above and your completed levels, scores, and moves will appear here.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {history.slice(0, 8).map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-hairline)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem',
                }}
              >
                <div>
                  <strong style={{ textTransform: 'capitalize' }}>
                    {item.gameId === 'bubble'
                      ? 'Bubble Therapy'
                      : item.gameId === 'difference'
                      ? 'Find the Difference'
                      : 'Emoji Chaos'}
                  </strong>{' '}
                  • Level {item.level} • Score {item.score} • Moves {item.moves}
                </div>
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.8rem' }}>
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
