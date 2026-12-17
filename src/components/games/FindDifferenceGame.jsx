import React, { useEffect, useState } from 'react';
import { Lightbulb, RotateCcw, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../utils/api';
import PageLoader from '../PageLoader';

export default function FindDifferenceGame({ onSessionSaved }) {
  const [levels, setLevels] = useState([]);
  const [source, setSource] = useState('local');
  const [levelIdx, setLevelIdx] = useState(0);
  const [foundIds, setFoundIds] = useState([]);
  const [hintId, setHintId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startedAt, setStartedAt] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/api/games/find-difference/levels');
        if (active) {
          setLevels(res.levels || []);
          setSource(res.source || 'local');
        }
      } catch (err) {
        if (active) setError(err.message || 'Could not load Find the Difference levels.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const current = levels[levelIdx];
  const diffs = current?.differences || [];
  const isComplete = diffs.length > 0 && foundIds.length === diffs.length;

  const handleSelectLevel = (idx) => {
    setLevelIdx(idx);
    setFoundIds([]);
    setHintId(null);
    setStartedAt(Date.now());
  };

  const handleSpot = async (diffId) => {
    if (foundIds.includes(diffId)) return;
    const nextFound = [...foundIds, diffId];
    setFoundIds(nextFound);
    setHintId(null);

    if (nextFound.length === diffs.length && current) {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      await onSessionSaved({
        gameId: 'difference',
        level: current.level,
        score: diffs.length * 25,
        moves: nextFound.length,
        durationSeconds,
        completed: true,
      });
    }
  };

  const handleHint = () => {
    const remaining = diffs.find((d) => !foundIds.includes(d.id));
    if (remaining) setHintId(remaining.id);
  };

  if (loading) {
    return <PageLoader fullScreen={false} message="Loading Find the Difference scenes..." />;
  }

  if (error || !current) {
    return (
      <div className="notice-banner notice-crisis">
        <span>{error || 'No scenes available.'}</span>
      </div>
    );
  }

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
            Calm &amp; Focus • {source === 'pexels' ? 'Pexels API' : 'Local Safe Images'}
          </span>
          <h2 style={{ fontSize: '1.35rem' }}>
            Find the Difference — Level {current.level}: {current.title}
          </h2>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {levels.map((lvl, idx) => (
            <button
              key={lvl.level}
              type="button"
              className={`tag-pill ${levelIdx === idx ? 'active' : ''}`}
              onClick={() => handleSelectLevel(idx)}
            >
              Lvl {lvl.level}
            </button>
          ))}
          <button type="button" className="btn btn-clay btn-sm" onClick={handleHint} disabled={isComplete}>
            <Lightbulb size={15} />
            Hint
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleSelectLevel(levelIdx)}
          >
            <RotateCcw size={15} />
            Restart
          </button>
        </div>
      </div>

      <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginBottom: 14 }}>
        Compare the original scene on the left with the modified scene on the right. Tap the{' '}
        <strong>{diffs.length}</strong> subtle differences on the right image ({foundIds.length} /{' '}
        {diffs.length} found).
      </p>

      {isComplete && (
        <div className="notice-banner notice-info" style={{ marginBottom: 14 }}>
          <CheckCircle2 size={18} color="var(--sage)" />
          <div>
            <strong>Level {current.level} complete!</strong> Progress saved to PostgreSQL.{' '}
            {levelIdx < levels.length - 1 && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginLeft: 10 }}
                onClick={() => handleSelectLevel(levelIdx + 1)}
              >
                Next Level
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid-2">
        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>
            Original Scene
          </div>
          <div
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--border-hairline)',
              aspectRatio: '3 / 2',
            }}
          >
            <img
              src={current.imageUrl}
              alt={`${current.title} original`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)', marginBottom: 6 }}>
            Tap Differences Here
          </div>
          <div
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--border-hairline)',
              aspectRatio: '3 / 2',
            }}
          >
            <img
              src={current.imageUrl}
              alt={`${current.title} spot differences`}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            {diffs.map((d) => {
              const found = foundIds.includes(d.id);
              const hinted = hintId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSpot(d.id)}
                  title={found ? d.label : 'Spot difference'}
                  aria-label={`Difference: ${d.label}`}
                  style={{
                    position: 'absolute',
                    left: `${d.xPct}%`,
                    top: `${d.yPct}%`,
                    transform: 'translate(-50%, -50%)',
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    border: found
                      ? '2.5px solid var(--sage)'
                      : hinted
                      ? '2.5px dashed var(--clay)'
                      : '1px solid transparent',
                    backgroundColor: found ? 'rgba(61, 107, 82, 0.22)' : 'transparent',
                    fontSize: '1.35rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  {d.emoji}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
