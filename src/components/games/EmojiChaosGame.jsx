import React, { useCallback, useEffect, useState } from 'react';
import { RotateCcw, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import PageLoader from '../PageLoader';

function shuffleCards(emojis) {
  const doubled = [...emojis, ...emojis].map((item, index) => ({
    uid: `${index}-${item.name}-${Math.random().toString(36).slice(2, 6)}`,
    emoji: item.emoji,
    name: item.name,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export default function EmojiChaosGame({ onSessionSaved }) {
  const [level, setLevel] = useState(1);
  const [cards, setCards] = useState([]);
  const [source, setSource] = useState('local');
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [completed, setCompleted] = useState(false);

  const loadDeck = useCallback(async (lvl) => {
    setLoading(true);
    setError('');
    setFlipped([]);
    setMoves(0);
    setCompleted(false);
    setStartedAt(Date.now());
    try {
      const res = await apiRequest(`/api/games/emoji-chaos/deck?level=${lvl}`);
      setCards(shuffleCards(res.emojis || []));
      setSource(res.source || 'local');
    } catch (err) {
      setError(err.message || 'Could not load Emoji Chaos deck.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDeck(level);
  }, [level, loadDeck]);

  const handleCardClick = (uid) => {
    if (completed || flipped.length >= 2) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.matched || flipped.includes(uid)) return;

    const nextFlipped = [...flipped, uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstUid, secondUid] = nextFlipped;
      const first = cards.find((c) => c.uid === firstUid);
      const second = cards.find((c) => c.uid === secondUid);

      if (first && second && first.emoji === second.emoji) {
        const updated = cards.map((c) =>
          c.uid === firstUid || c.uid === secondUid ? { ...c, matched: true } : c
        );
        setCards(updated);
        setFlipped([]);

        if (updated.every((c) => c.matched)) {
          setCompleted(true);
          const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
          const score = Math.max(20, level * 100 - nextMoves * 4);
          onSessionSaved({
            gameId: 'emoji',
            level,
            score,
            moves: nextMoves,
            durationSeconds,
            completed: true,
          });
        }
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  if (loading) {
    return <PageLoader fullScreen={false} message="Shuffling Emoji Chaos deck..." />;
  }

  if (error) {
    return (
      <div className="notice-banner notice-crisis">
        <span>{error}</span>
      </div>
    );
  }

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const totalPairs = cards.length / 2;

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
          <span className="badge badge-clay" style={{ marginBottom: 6 }}>
            Fun &amp; Entertainment • {source === 'emojihub' ? 'EmojiHub API' : 'Local Emoji Pool'}
          </span>
          <h2 style={{ fontSize: '1.35rem' }}>Emoji Chaos — Level {level}</h2>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[1, 2, 3].map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`tag-pill ${level === lvl ? 'active' : ''}`}
              onClick={() => setLevel(lvl)}
            >
              Lvl {lvl}
            </button>
          ))}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => loadDeck(level)}>
            <RotateCcw size={15} />
            Restart
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 18, marginBottom: 14, fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
        <span>
          Moves: <strong style={{ color: 'var(--ink-primary)' }}>{moves}</strong>
        </span>
        <span>
          Pairs: <strong style={{ color: 'var(--ink-primary)' }}>{matchedPairs} / {totalPairs}</strong>
        </span>
      </div>

      {completed && (
        <div className="notice-banner notice-info" style={{ marginBottom: 14 }}>
          <CheckCircle2 size={18} color="var(--sage)" />
          <div>
            <strong>Level {level} cleared in {moves} moves!</strong> Result saved to PostgreSQL.
          </div>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 10,
          maxWidth: 460,
        }}
      >
        {cards.map((card) => {
          const isRevealed = card.matched || flipped.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(card.uid)}
              aria-label={isRevealed ? card.name : 'Hidden emoji card'}
              style={{
                height: 74,
                borderRadius: 'var(--radius-md)',
                border: card.matched
                  ? '2px solid var(--sage)'
                  : '1px solid var(--border-hairline)',
                backgroundColor: isRevealed ? 'var(--bg-surface)' : 'var(--sage-wash)',
                fontSize: isRevealed ? '1.85rem' : '1.1rem',
                color: 'var(--sage)',
                cursor: card.matched ? 'default' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isRevealed ? card.emoji : '✦'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
