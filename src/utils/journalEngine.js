import { MOOD_OPTIONS } from '../data/wellnessData';

/**
 * Local, private reflective question generator and explicit-consent summarizer.
 * Never sends journal content to external AI services.
 */

export function generateReflectiveQuestions({ content = '', moodId = '', tags = [] }) {
  const text = content.toLowerCase();
  const questions = [];

  if (tags.includes('Study / Exams') || text.includes('exam') || text.includes('study') || text.includes('deadline')) {
    questions.push('What is one small study task you can finish in 15 minutes so the rest of the day feels lighter?');
    questions.push('After studying today, what kind of short break would genuinely help your mind rest?');
  }

  if (tags.includes('Work') || text.includes('work') || text.includes('office') || text.includes('meeting')) {
    questions.push('Which responsibility feels heaviest right now, and is any piece of it okay to pause until tomorrow?');
  }

  if (tags.includes('Sleep') || text.includes('sleep') || text.includes('tired') || text.includes('exhausted')) {
    questions.push('What is one gentle screen-free cue that could help you wind down 20 minutes earlier tonight?');
  }

  if (tags.includes('Family & Friends') || text.includes('friend') || text.includes('family') || text.includes('lonely')) {
    questions.push('Who is one person you trust enough to share a brief, honest hello with this week?');
  }

  if (moodId === 'anxious' || moodId === 'overwhelmed' || text.includes('worry') || text.includes('anxious')) {
    questions.push('Which worries on your mind today are within your control right now, and which ones can wait?');
  }

  if (moodId === 'low' || text.includes('sad') || text.includes('heavy')) {
    questions.push('If a close friend wrote this page today, what kind sentence would you offer them?');
  }

  if (moodId === 'radiant' || moodId === 'calm' || text.includes('grateful') || text.includes('happy')) {
    questions.push('What helped make space for this steadier moment, and how can you revisit it later this week?');
  }

  const fallbacks = [
    'What emotion feels loudest in this entry, and what does it seem to be asking for right now?',
    'What is one small thing you handled gently today, even if it felt minor?',
    'What is one boundary or quiet habit that would make tomorrow a little kinder?',
  ];

  while (questions.length < 3) {
    const next = fallbacks[questions.length];
    if (!questions.includes(next)) questions.push(next);
  }

  return questions.slice(0, 3);
}

export function summarizeJournalLocally(entry) {
  const raw = (entry.content || '').trim();
  const sentences = raw
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const moodMeta = MOOD_OPTIONS.find((m) => m.id === entry.moodId);
  const tags = entry.tags || [];
  const wordCount = raw ? raw.split(/\s+/).length : 0;

  let toneSummary = 'You took a thoughtful pause to put your feelings into words.';
  if (moodMeta) {
    if (moodMeta.score <= 2) {
      toneSummary = `This page captures a ${moodMeta.label.toLowerCase()} moment, showing honesty about what has felt heavy.`;
    } else if (moodMeta.score >= 4) {
      toneSummary = `This reflection holds a ${moodMeta.label.toLowerCase()} tone and notes moments worth savoring.`;
    } else {
      toneSummary = `This entry reflects a ${moodMeta.label.toLowerCase()} check-in as you take the day step by step.`;
    }
  }

  const contextNote = tags.length
    ? ` Key themes noted: ${tags.join(', ')}.`
    : '';

  const anchorLine = sentences[0]
    ? ` Your main thought centered around: "${sentences[0].slice(0, 120)}${sentences[0].length > 120 ? '...' : ''}"`
    : '';

  return {
    summaryText: `${toneSummary}${contextNote}${anchorLine}`,
    wordCount,
    gentleClosing: 'Private local summary only. Never diagnostic and never shared externally.',
  };
}
