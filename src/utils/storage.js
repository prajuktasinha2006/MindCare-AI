const USERS_KEY = 'mindcare_users_v1';
const SESSION_KEY = 'mindcare_session_v1';

const userDataKey = (userId, slice) => `mindcare_user_${userId}_${slice}_v1`;

export const DEMO_USER = {
  id: 'demo-user',
  name: 'Alex Rivera',
  email: 'demo@mindcare.ai',
  isDemo: true,
};

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function getStoredUsers() {
  return safeParse(localStorage.getItem(USERS_KEY), []);
}

export function saveStoredUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getActiveSession() {
  return safeParse(localStorage.getItem(SESSION_KEY), null);
}

export function setActiveSession(user) {
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
}

export function buildDemoSeedMoods() {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'demo-m-7',
      moodId: 'radiant',
      intensity: 5,
      tags: ['Quiet Time', 'Movement'],
      note: 'Started the morning with stretching and felt focused and hopeful.',
      createdAt: new Date(now - day * 0.1).toISOString(),
    },
    {
      id: 'demo-m-6',
      moodId: 'calm',
      intensity: 4,
      tags: ['Sleep', 'Quiet Time'],
      note: 'Slept well and took 10 minutes with tea before checking messages.',
      createdAt: new Date(now - day * 1.1).toISOString(),
    },
    {
      id: 'demo-m-5',
      moodId: 'anxious',
      intensity: 4,
      tags: ['Study / Exams'],
      note: 'Felt tense before my project presentation, and taking a slow break helped.',
      createdAt: new Date(now - day * 2.1).toISOString(),
    },
    {
      id: 'demo-m-4',
      moodId: 'okay',
      intensity: 3,
      tags: ['Work', 'Movement'],
      note: 'Busy afternoon; an evening walk cleared my head a bit.',
      createdAt: new Date(now - day * 3.1).toISOString(),
    },
    {
      id: 'demo-m-3',
      moodId: 'radiant',
      intensity: 5,
      tags: ['Family & Friends', 'Movement'],
      note: 'Had a genuinely warm call with my sister and finished my tasks early.',
      createdAt: new Date(now - day * 4.1).toISOString(),
    },
    {
      id: 'demo-m-2',
      moodId: 'low',
      intensity: 2,
      tags: ['Sleep', 'Study / Exams'],
      note: 'Stayed up too late revising and woke up sluggish.',
      createdAt: new Date(now - day * 5.1).toISOString(),
    },
    {
      id: 'demo-m-1',
      moodId: 'calm',
      intensity: 4,
      tags: ['Quiet Time', 'Health'],
      note: 'Took a slow Sunday afternoon away from screens to recharge.',
      createdAt: new Date(now - day * 6.1).toISOString(),
    },
  ];
}

export function build30DaySampleMoods() {
  const now = Date.now();
  const day = 86400000;
  const seven = buildDemoSeedMoods();
  const earlier = [
    {
      id: 'demo-m-8',
      moodId: 'anxious',
      intensity: 4,
      tags: ['Study / Exams', 'Sleep'],
      note: 'Midterm prep week felt tight on time.',
      createdAt: new Date(now - day * 9.2).toISOString(),
    },
    {
      id: 'demo-m-9',
      moodId: 'calm',
      intensity: 4,
      tags: ['Movement', 'Family & Friends'],
      note: 'Weekend walk with friends lifted my energy.',
      createdAt: new Date(now - day * 12.4).toISOString(),
    },
    {
      id: 'demo-m-10',
      moodId: 'overwhelmed',
      intensity: 4,
      tags: ['Study / Exams', 'Work'],
      note: 'Too many deadlines stacked in one afternoon.',
      createdAt: new Date(now - day * 16.3).toISOString(),
    },
    {
      id: 'demo-m-11',
      moodId: 'okay',
      intensity: 3,
      tags: ['Work'],
      note: 'Steady workday after catching up on sleep.',
      createdAt: new Date(now - day * 20.1).toISOString(),
    },
    {
      id: 'demo-m-12',
      moodId: 'radiant',
      intensity: 5,
      tags: ['Quiet Time', 'Movement'],
      note: 'Great morning routine and zero afternoon rush.',
      createdAt: new Date(now - day * 24.5).toISOString(),
    },
  ];
  return [...seven, ...earlier];
}

export function buildDemoSeedJournals() {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: 'demo-j-1',
      title: 'Giving myself permission to pause',
      moodId: 'calm',
      tags: ['Quiet Time', 'Sleep'],
      content:
        'Noticing how much calmer my evenings feel when I step away from notifications for 20 minutes before bed. Progress does not have to be dramatic to count.',
      createdAt: new Date(now - day * 0.4).toISOString(),
      updatedAt: new Date(now - day * 0.4).toISOString(),
    },
    {
      id: 'demo-j-2',
      title: 'Handling study pressure one block at a time',
      moodId: 'anxious',
      tags: ['Study / Exams', 'Family & Friends'],
      content:
        'Deadlines felt heavy on Tuesday, so I asked a classmate for help instead of bottling it up. Breaking work into small 20-minute blocks made starting much easier.',
      createdAt: new Date(now - day * 2.3).toISOString(),
      updatedAt: new Date(now - day * 2.3).toISOString(),
    },
  ];
}

export function buildWelcomeMessages(userName = 'there') {
  return [
    {
      id: 'welcome-msg',
      sender: 'bot',
      isDemoLabel: true,
      text: `Hi ${userName}. I'm MindCare AI's reflection companion (Demo Mode). I can listen, share calming grounding steps, and point you toward helpful resources, though I cannot diagnose medical or mental health conditions. How are things feeling today?`,
      suggestions: ['I feel overwhelmed today', 'Help me calm down', 'Trouble sleeping lately'],
      createdAt: new Date().toISOString(),
    },
  ];
}

export function loadUserSlice(userId, slice, fallback) {
  const raw = localStorage.getItem(userDataKey(userId, slice));
  if (raw !== null) {
    return safeParse(raw, fallback);
  }
  if (userId === DEMO_USER.id) {
    if (slice === 'moods') {
      const seed = buildDemoSeedMoods();
      saveUserSlice(userId, 'moods', seed);
      return seed;
    }
    if (slice === 'journals') {
      const seed = buildDemoSeedJournals();
      saveUserSlice(userId, 'journals', seed);
      return seed;
    }
  }
  return fallback;
}

export function saveUserSlice(userId, slice, value) {
  localStorage.setItem(userDataKey(userId, slice), JSON.stringify(value));
}

export function clearAllUserData(userId) {
  const arraySlices = ['moods', 'journals', 'chat', 'completed_wellness', 'saved_wellness'];
  arraySlices.forEach((slice) => {
    localStorage.setItem(userDataKey(userId, slice), JSON.stringify([]));
  });
  localStorage.setItem(userDataKey(userId, 'privacy_blur'), JSON.stringify(false));
  localStorage.removeItem(userDataKey(userId, 'daily_plan'));
}
