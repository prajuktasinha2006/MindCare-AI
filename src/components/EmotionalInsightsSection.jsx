import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Brain, Info, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzeEmotionalPatterns } from '../utils/insightsEngine';
import PageLoader from './PageLoader';

export default function EmotionalInsightsSection() {
  const { moods, load30DaySampleData, fetchInsights } = useApp();
  const [windowDays, setWindowDays] = useState(7);
  const [analysis, setAnalysis] = useState(() => analyzeEmotionalPatterns(moods, 7));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchInsights(windowDays);
        if (active && data) {
          setAnalysis(data);
        }
      } catch {
        if (active) {
          setAnalysis(analyzeEmotionalPatterns(moods, windowDays));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [moods, windowDays, fetchInsights]);

  return (
    <section id="ai-emotional-insights" className="card" style={{ marginBottom: 22 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 14,
          paddingBottom: 16,
          marginBottom: 18,
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 8 }}>
            <Brain size={13} /> Pattern Analysis • Non-Diagnostic
          </span>
          <h2 style={{ fontSize: '1.45rem' }}>AI Emotional Insights</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginTop: 4 }}>
            Observations computed from your PostgreSQL mood history and context tags over 7 or 30
            days.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className={`tag-pill ${windowDays === 7 ? 'active' : ''}`}
            onClick={() => setWindowDays(7)}
          >
            7 Days (Weekly)
          </button>
          <button
            type="button"
            className={`tag-pill ${windowDays === 30 ? 'active' : ''}`}
            onClick={() => setWindowDays(30)}
          >
            30 Days (Monthly)
          </button>
          {windowDays === 30 && analysis.totalCount <= 7 && (
            <button
              type="button"
              className="btn btn-clay btn-sm"
              onClick={load30DaySampleData}
            >
              <Sparkles size={14} />
              Load 30-Day Sample
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <PageLoader fullScreen={false} message="Analyzing emotional patterns..." />
      ) : (
        <>
          {/* Weekly / Monthly Visualizations */}
          <div className="grid-2" style={{ marginBottom: 20 }}>
            <div
              style={{
                padding: 18,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-hairline)',
                backgroundColor: 'var(--bg-page)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <h3 style={{ fontSize: '1.08rem' }}>
                  {windowDays === 7 ? 'Weekly Mood Rhythm' : 'Monthly 4-Week Mood View'}
                </h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                  {analysis.totalCount} check-in{analysis.totalCount === 1 ? '' : 's'}
                </span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                {windowDays === 7
                  ? 'Daily average check-in tone across the past 7 days.'
                  : 'Week-by-week mood average across the past 30 days.'}
              </p>

              <div
                className="mood-chart"
                style={{
                  gridTemplateColumns: `repeat(${analysis.timelineBuckets.length}, minmax(0, 1fr))`,
                  height: 152,
                }}
              >
                {analysis.timelineBuckets.map((bucket, idx) => {
                  const pct =
                    bucket.count > 0 ? Math.max(22, Math.round((bucket.avgScore / 5) * 100)) : 8;
                  return (
                    <div key={`${bucket.label}-${idx}`} className="mood-bar-col">
                      <span style={{ fontSize: '1rem' }}>{bucket.emoji}</span>
                      <div className="mood-bar-track" style={{ height: 88 }}>
                        <div
                          className="mood-bar-fill"
                          style={{
                            height: `${pct}%`,
                            opacity: bucket.count > 0 ? 1 : 0.28,
                          }}
                          title={
                            bucket.count > 0
                              ? `${bucket.label}: avg ${bucket.avgScore.toFixed(1)}/5 (${bucket.count} logs)`
                              : `${bucket.label}: no logs`
                          }
                        />
                      </div>
                      <span
                        style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--ink-primary)' }}
                      >
                        {bucket.label}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
                        {bucket.subLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                padding: 18,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-hairline)',
                backgroundColor: 'var(--bg-page)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: 8 }}>
                  Mood &amp; Context Breakdown ({windowDays}d)
                </h3>

                {analysis.moodCounts.length === 0 ? (
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                    Log moods with context tags (Sleep, Study / Exams, Work, Family &amp; Friends)
                    to see your breakdown here.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    {analysis.moodCounts.slice(0, 4).map((m) => {
                      const pct = Math.round((m.count / analysis.totalCount) * 100);
                      return (
                        <div key={m.id}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: '0.84rem',
                              marginBottom: 4,
                            }}
                          >
                            <span>
                              {m.emoji} <strong>{m.label}</strong>
                            </span>
                            <span style={{ color: 'var(--ink-muted)' }}>
                              {m.count} ({pct}%)
                            </span>
                          </div>
                          <div
                            style={{
                              height: 8,
                              borderRadius: 99,
                              backgroundColor: 'var(--bg-subtle)',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: `${pct}%`,
                                height: '100%',
                                backgroundColor: 'var(--sage)',
                                borderRadius: 99,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {analysis.rankedTags.length > 0 && (
                <div style={{ paddingTop: 10, borderTop: '1px solid var(--border-hairline)' }}>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: 'var(--ink-muted)',
                      marginBottom: 6,
                    }}
                  >
                    Top context themes
                  </div>
                  <div className="tag-row">
                    {analysis.rankedTags.slice(0, 5).map((t) => (
                      <span key={t.tag} className="badge badge-neutral">
                        {t.tag} ({t.total})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Insight Observation Cards */}
          <div className="grid-2" style={{ marginBottom: 16 }}>
            {analysis.insights.map((ins) => {
              const cardBg =
                ins.tone === 'clay'
                  ? 'var(--clay-wash)'
                  : ins.tone === 'sage'
                  ? 'var(--sage-wash)'
                  : 'var(--bg-page)';
              return (
                <div
                  key={ins.id}
                  style={{
                    padding: 18,
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: cardBg,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <h3 style={{ fontSize: '1.12rem', marginBottom: 6 }}>{ins.title}</h3>
                    <p style={{ fontSize: '0.92rem', color: 'var(--ink-primary)', marginBottom: 10 }}>
                      {ins.observation}
                    </p>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 6,
                        fontSize: '0.8rem',
                        color: 'var(--ink-muted)',
                        paddingTop: 8,
                        borderTop: '1px solid var(--border-hairline)',
                      }}
                    >
                      <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>
                        <strong>How this was generated:</strong> {ins.howGenerated}
                      </span>
                    </div>
                  </div>

                  <div>
                    <Link to={ins.suggestionRoute} className="btn btn-outline btn-sm">
                      {ins.suggestionLabel}
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: '0.82rem',
          color: 'var(--ink-muted)',
        }}
      >
        <ShieldCheck size={15} color="var(--sage)" style={{ flexShrink: 0 }} />
        <span>
          Insights are calculated privately from your saved database logs for self-reflection only.
          MindCare AI never diagnoses mental health conditions or predicts disorders.
        </span>
      </div>
    </section>
  );
}
