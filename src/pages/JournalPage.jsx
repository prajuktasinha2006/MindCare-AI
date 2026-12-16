import React, { useState } from 'react';
import {
  Lock,
  Sparkles,
  Download,
  Edit3,
  Trash2,
  Search,
  Eye,
  EyeOff,
  Save,
  X,
  FileText,
  HelpCircle,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useApp } from '../context/AppContext';
import { MOOD_OPTIONS, MOOD_TAGS } from '../data/wellnessData';
import '../styles/workspace.css';

export default function JournalPage() {
  const {
    journals,
    addJournal,
    updateJournal,
    deleteJournal,
    requestReflectiveQuestions,
    requestJournalSummary,
    privacyBlur,
    setPrivacyBlur,
    showToast,
  } = useApp();

  const [title, setTitle] = useState('');
  const [moodId, setMoodId] = useState('calm');
  const [selectedTags, setSelectedTags] = useState([]);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [reflectiveQuestions, setReflectiveQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [entrySummaries, setEntrySummaries] = useState({});
  const [loadingSummaryId, setLoadingSummaryId] = useState(null);

  const [search, setSearch] = useState('');
  const [filterMood, setFilterMood] = useState('all');
  const [filterTag, setFilterTag] = useState('all');

  const todayStamp = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleGenerateQuestions = async () => {
    setLoadingQuestions(true);
    try {
      const res = await requestReflectiveQuestions({
        content,
        moodId,
        tags: selectedTags,
        consent: true,
      });
      setReflectiveQuestions(res.questions || []);
      showToast('Generated reflective questions');
    } catch (err) {
      showToast(err.message || 'Could not generate questions');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleInsertQuestion = (q) => {
    setContent((prev) => (prev ? `${prev}\n\n${q}\n` : `${q}\n`));
  };

  const handleRequestSummary = async (entry) => {
    if (entrySummaries[entry.id]) {
      setEntrySummaries((prev) => {
        const copy = { ...prev };
        delete copy[entry.id];
        return copy;
      });
      return;
    }
    setLoadingSummaryId(entry.id);
    try {
      const summary = await requestJournalSummary(entry.id, true);
      setEntrySummaries((prev) => ({ ...prev, [entry.id]: summary }));
      showToast('Generated private summary');
    } catch (err) {
      showToast(err.message || 'Could not summarize entry');
    } finally {
      setLoadingSummaryId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      showToast('Write a few words before saving your journal entry.');
      return;
    }
    if (editingId) {
      await updateJournal(editingId, { title, moodId, tags: selectedTags, content });
      setEditingId(null);
    } else {
      await addJournal({ title, moodId, tags: selectedTags, content });
    }
    setTitle('');
    setMoodId('calm');
    setSelectedTags([]);
    setContent('');
    setReflectiveQuestions([]);
  };

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setMoodId(entry.moodId || '');
    setSelectedTags(entry.tags || []);
    setContent(entry.content);
    setReflectiveQuestions([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setMoodId('calm');
    setSelectedTags([]);
    setContent('');
  };

  const handleExport = () => {
    if (journals.length === 0) {
      showToast('No journal entries to export yet.');
      return;
    }
    const text = journals
      .map((j) => {
        const moodLabel = MOOD_OPTIONS.find((m) => m.id === j.moodId)?.label || 'Not tagged';
        const tagLine = (j.tags || []).length ? j.tags.join(', ') : 'None';
        return `Title: ${j.title}\nDate: ${new Date(j.createdAt).toLocaleString()}\nMood: ${moodLabel}\nTags: ${tagLine}\n\n${j.content}\n\n------------------------------\n`;
      })
      .join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindcare-private-journal-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported your private journal (.txt)');
  };

  const filteredJournals = journals.filter((entry) => {
    const matchesMood = filterMood === 'all' || entry.moodId === filterMood;
    const matchesTag = filterTag === 'all' || (entry.tags || []).includes(filterTag);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      entry.content.toLowerCase().includes(q) ||
      (entry.tags || []).some((t) => t.toLowerCase().includes(q));
    return matchesMood && matchesTag && matchesSearch;
  });

  return (
    <AppLayout>
      <div className="page-header">
        <div>
          <span className="badge badge-sage" style={{ marginBottom: 8 }}>
            <Lock size={13} /> Local Device Only
          </span>
          <h1 className="page-title">My Private Journal</h1>
          <p className="page-subtitle">
            Write openly, tag moods or context, and request gentle local summaries whenever you
            choose.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPrivacyBlur((prev) => !prev)}
          >
            {privacyBlur ? <Eye size={15} /> : <EyeOff size={15} />}
            {privacyBlur ? 'Show Entries' : 'Privacy Shield'}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExport}>
            <Download size={15} />
            Export .TXT
          </button>
        </div>
      </div>

      {/* Explicit Consent & Privacy Notice */}
      <div className="notice-banner notice-info" style={{ marginBottom: 20 }}>
        <Lock size={18} color="var(--sage)" style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Private Smart Journal:</strong> Your entries stay inside your browser and are
          never sent to external AI services without your explicit consent. Reflective questions and
          summaries run locally on your device only when you click them.
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Clean Writing Sheet */}
        <form className="journal-sheet" onSubmit={handleSubmit}>
          <div className="journal-sheet-header">
            <div>
              <div className="journal-date-stamp">{todayStamp}</div>
              <h2 style={{ fontSize: '1.3rem', marginTop: 3 }}>
                {editingId ? 'Edit Journal Entry' : 'New Writing Page'}
              </h2>
            </div>

            <button
              type="button"
              className="btn btn-clay btn-sm"
              onClick={handleGenerateQuestions}
              disabled={loadingQuestions}
            >
              <HelpCircle size={14} />
              {loadingQuestions ? 'Thinking...' : 'Reflective Questions'}
            </button>
          </div>

          {reflectiveQuestions.length > 0 && (
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--sage-wash)',
                border: '1px solid var(--border-hairline)',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--sage)',
                  marginBottom: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>Optional AI Reflective Questions (Local)</span>
                <button
                  type="button"
                  onClick={() => setReflectiveQuestions([])}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--ink-muted)',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                  }}
                >
                  Dismiss
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {reflectiveQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleInsertQuestion(q)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-hairline)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--ink-primary)',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                    }}
                    title="Click to add this question to your writing sheet"
                  >
                    + {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="field" style={{ marginBottom: 14 }}>
            <label className="field-label" htmlFor="journal-title">
              Title (Optional)
            </label>
            <input
              id="journal-title"
              type="text"
              className="input"
              placeholder="e.g., Slowing down after a busy afternoon"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field" style={{ marginBottom: 14 }}>
            <span className="field-label">Optional Mood Tag</span>
            <div className="tag-row">
              <button
                type="button"
                className={`tag-pill ${moodId === '' ? 'active' : ''}`}
                onClick={() => setMoodId('')}
              >
                None
              </button>
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`tag-pill ${moodId === m.id ? 'active' : ''}`}
                  onClick={() => setMoodId(m.id)}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginBottom: 14 }}>
            <span className="field-label">Optional Context Tags</span>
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
            <label className="field-label" htmlFor="journal-content">
              Your Thoughts
            </label>
            <textarea
              id="journal-content"
              className="textarea"
              style={{ minHeight: 180, lineHeight: 1.7 }}
              placeholder="Write freely. Nothing leaves this device..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              <Save size={15} />
              {editingId ? 'Update Entry' : 'Save Privately'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-outline" onClick={cancelEdit}>
                <X size={15} />
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Right: Previous Entries by Date */}
        <div className="journal-sheet">
          <div className="journal-sheet-header" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.25rem' }}>
              Previous Entries ({filteredJournals.length})
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPrivacyBlur((prev) => !prev)}
            >
              {privacyBlur ? <Eye size={14} /> : <EyeOff size={14} />}
              {privacyBlur ? 'Reveal' : 'Blur'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 170px' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ink-muted)',
                }}
              />
              <input
                type="search"
                className="input"
                placeholder="Search entries or tags..."
                style={{ paddingLeft: 34, paddingTop: 9, paddingBottom: 9 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select"
              style={{ width: 'auto', padding: '9px 12px', fontSize: '0.86rem' }}
              value={filterMood}
              onChange={(e) => setFilterMood(e.target.value)}
              aria-label="Filter journal by mood"
            >
              <option value="all">All Moods</option>
              {MOOD_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.emoji} {m.label}
                </option>
              ))}
            </select>

            <select
              className="select"
              style={{ width: 'auto', padding: '9px 12px', fontSize: '0.86rem' }}
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              aria-label="Filter journal by context tag"
            >
              <option value="all">All Tags</option>
              {MOOD_TAGS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {filteredJournals.length === 0 ? (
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
              No matching entries yet. Write your first private page on the left.
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                maxHeight: 620,
                overflowY: 'auto',
              }}
            >
              {filteredJournals.map((entry) => {
                const moodMeta = MOOD_OPTIONS.find((m) => m.id === entry.moodId);
                const summary = entrySummaries[entry.id];
                return (
                  <article key={entry.id} className="journal-entry-card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 10,
                        marginBottom: 8,
                      }}
                    >
                      <div>
                        <div className="journal-date-stamp" style={{ marginBottom: 4 }}>
                          {new Date(entry.createdAt).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                          {moodMeta ? ` • ${moodMeta.emoji} ${moodMeta.label}` : ''}
                        </div>
                        <h3
                          className={privacyBlur ? 'privacy-blur' : ''}
                          style={{ fontSize: '1.15rem' }}
                        >
                          {entry.title}
                        </h3>
                      </div>

                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => startEdit(entry)}
                          aria-label="Edit journal entry"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => deleteJournal(entry.id)}
                          aria-label="Delete journal entry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {entry.tags?.length > 0 && (
                      <div className="tag-row" style={{ marginBottom: 10 }}>
                        {entry.tags.map((t) => (
                          <span key={t} className="badge badge-sage" style={{ fontSize: '0.74rem' }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <p
                      className={`journal-ruled-body ${privacyBlur ? 'privacy-blur' : ''}`}
                      style={{ fontSize: '0.93rem', color: 'var(--ink-muted)', marginBottom: 12 }}
                    >
                      {entry.content}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleRequestSummary(entry)}
                        disabled={loadingSummaryId === entry.id}
                      >
                        <FileText size={14} />
                        {loadingSummaryId === entry.id
                          ? 'Summarizing...'
                          : summary
                          ? 'Hide Summary'
                          : 'Gentle Summary'}
                      </button>
                    </div>

                    {summary && (
                      <div
                        className={privacyBlur ? 'privacy-blur' : ''}
                        style={{
                          marginTop: 12,
                          padding: 12,
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--sage-wash)',
                          border: '1px solid var(--border-hairline)',
                          fontSize: '0.86rem',
                        }}
                      >
                        <div style={{ fontWeight: 700, color: 'var(--sage)', marginBottom: 4 }}>
                          <Sparkles size={13} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} />
                          Gentle Local Summary ({summary.wordCount} words)
                        </div>
                        <p style={{ color: 'var(--ink-primary)', marginBottom: 4 }}>
                          {summary.summaryText}
                        </p>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                          {summary.gentleClosing}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
