export const WELLNESS_GOALS = [
  { id: 'stress', label: 'Ease daily stress' },
  { id: 'sleep', label: 'Better rest & sleep' },
  { id: 'study_work', label: 'Study / work balance' },
  { id: 'mindfulness', label: 'Calm & mindfulness' },
  { id: 'joy', label: 'Make time for joy' },
];

export const WELLNESS_PREFERENCES = [
  { id: 'quiet', label: 'Quiet & solo' },
  { id: 'movement', label: 'Light movement' },
  { id: 'writing', label: 'Writing & reflection' },
  { id: 'connection', label: 'Social connection' },
];

const PLAN_LIBRARY = [
  {
    id: 'p-mindful-breath',
    title: 'Short mindfulness breathing break',
    category: 'Mindfulness',
    duration: '3 min',
    moods: ['anxious', 'overwhelmed', 'okay', 'calm'],
    goals: ['stress', 'mindfulness', 'sleep'],
    prefs: ['quiet'],
    route: '/calm',
    routeLabel: 'Open Calm Space',
  },
  {
    id: 'p-journal-unload',
    title: 'Write one honest journal paragraph',
    category: 'Journaling',
    duration: '5 min',
    moods: ['anxious', 'overwhelmed', 'low', 'okay', 'radiant'],
    goals: ['stress', 'mindfulness', 'study_work'],
    prefs: ['writing', 'quiet'],
    route: '/journal',
    routeLabel: 'Open Private Journal',
  },
  {
    id: 'p-relax-timer',
    title: 'Screen-free relaxation timer',
    category: 'Relaxation',
    duration: '5 min',
    moods: ['anxious', 'overwhelmed', 'low', 'calm'],
    goals: ['sleep', 'stress', 'mindfulness'],
    prefs: ['quiet'],
    route: '/calm',
    routeLabel: 'Start Timer',
  },
  {
    id: 'p-study-work-break',
    title: 'Step away from work or studies for water & stretch',
    category: 'Study / Work Break',
    duration: '5 min',
    moods: ['anxious', 'overwhelmed', 'okay', 'low'],
    goals: ['study_work', 'stress'],
    prefs: ['movement', 'quiet'],
  },
  {
    id: 'p-enjoyable-activity',
    title: 'Spend 15 minutes on an enjoyable hobby or music',
    category: 'Enjoyable Activity',
    duration: '15 min',
    moods: ['low', 'okay', 'calm', 'radiant'],
    goals: ['joy', 'stress'],
    prefs: ['quiet', 'writing'],
  },
  {
    id: 'p-grounding',
    title: '5-4-3-2-1 sensory grounding reset',
    category: 'Grounding',
    duration: '3 min',
    moods: ['anxious', 'overwhelmed'],
    goals: ['stress', 'mindfulness'],
    prefs: ['quiet'],
    route: '/calm',
    routeLabel: 'Try in Calm Space',
  },
  {
    id: 'p-walk',
    title: '10-minute daylight walk without notifications',
    category: 'Movement',
    duration: '10 min',
    moods: ['low', 'okay', 'calm', 'radiant'],
    goals: ['sleep', 'joy', 'study_work'],
    prefs: ['movement'],
  },
  {
    id: 'p-connect',
    title: 'Send a warm check-in message to someone you trust',
    category: 'Connection',
    duration: '3 min',
    moods: ['low', 'calm', 'radiant', 'okay'],
    goals: ['joy', 'stress'],
    prefs: ['connection'],
  },
  {
    id: 'p-sleep-winddown',
    title: 'Dim bright lights 25 minutes before bed',
    category: 'Sleep Wind-Down',
    duration: '10 min',
    moods: ['anxious', 'overwhelmed', 'low', 'calm'],
    goals: ['sleep'],
    prefs: ['quiet'],
  },
];

export function generateDailyWellnessPlan({
  moodId = 'calm',
  goals = ['stress', 'mindfulness'],
  preferences = ['quiet'],
  completedWellness = [],
  savedWellness = [],
  variantSeed = 0,
}) {
  const scored = PLAN_LIBRARY.map((item, idx) => {
    let score = 0;
    if (item.moods.includes(moodId)) score += 3;
    if (item.goals.some((g) => goals.includes(g))) score += 2.5;
    if (item.prefs.some((p) => preferences.includes(p))) score += 2;
    if (savedWellness.length > 0 && idx % 2 === 0) score += 0.5;
    if (completedWellness.length > 0 && item.category === 'Mindfulness') score += 0.3;
    // Rotate slight tie-breaker when user clicks Regenerate Plan
    const jitter = ((idx + variantSeed * 3) % PLAN_LIBRARY.length) * 0.15;
    return { ...item, _score: score + jitter };
  });

  scored.sort((a, b) => b._score - a._score);

  const selected = scored.slice(0, 5).map(({ _score, ...rest }) => ({
    ...rest,
    completed: false,
    isCustom: false,
  }));

  return selected;
}
