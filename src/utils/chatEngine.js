/**
 * Rule-based, clearly-labelled Demo Supportive Chat Engine.
 * IMPORTANT: Never diagnoses conditions and immediately surfaces crisis support when needed.
 */

const CRISIS_KEYWORDS = [
  'suicide',
  'kill myself',
  'end my life',
  'self harm',
  'self-harm',
  'hurt myself',
  'want to die',
  'not worth living',
  'hopeless',
  'give up on life',
];

const THEME_RULES = [
  {
    theme: 'anxiety',
    keywords: ['anxious', 'anxiety', 'panic', 'worried', 'worry', 'nervous', 'racing', 'overthinking', 'scared'],
    replies: [
      "It sounds like your mind is carrying a lot of 'what-ifs' right now. You don't have to solve everything in this single minute. Would you like to try 5-4-3-2-1 sensory grounding or browse a quick calming idea?",
      'Feeling tense or on edge can be exhausting. Remember that anxious feelings move in waves: they rise, peak, and soften. Try dropping your shoulders, unclenching your jaw, and taking one slow exhale longer than your inhale.',
    ],
    actions: [
      { label: 'Open Calm Space', route: '/calm' },
      { label: 'My Daily Wellness Plan', route: '/plan' },
    ],
    suggestions: ['Try Calm Space breathing', 'Help me reframe a worry', 'Log my mood'],
  },
  {
    theme: 'stress',
    keywords: ['stress', 'stressed', 'overwhelmed', 'exam', 'exams', 'deadline', 'work', 'too much', 'pressure', 'burnout'],
    replies: [
      'When everything feels urgent at once, it makes complete sense to feel stretched thin. Instead of looking at the whole mountain, what is one tiny 10-minute step you could take, or even one small break you can give yourself first?',
      'That sounds like a heavy workload. Writing swirling thoughts down in My Private Journal or picking one short break in your Daily Wellness Plan can help clear mental clutter right away.',
    ],
    actions: [
      { label: 'My Private Journal', route: '/journal' },
      { label: 'My Daily Wellness Plan', route: '/plan' },
    ],
    suggestions: ['Open Calm Space', 'I need a study break idea', 'Log my mood'],
  },
  {
    theme: 'sadness',
    keywords: ['sad', 'down', 'low', 'lonely', 'alone', 'cry', 'crying', 'empty', 'heavy', 'miss', 'tired of'],
    replies: [
      "I hear how heavy things feel right now, and I'm glad you spoke up instead of holding it all silently. You don't need to force cheerfulness. Taking one gentle moment at a time is enough right now.",
      'Heavy days happen, and they do not mean you are failing. If it feels helpful, consider writing a few honest lines in My Private Journal or texting a trusted friend just to say hello.',
    ],
    actions: [
      { label: 'My Private Journal', route: '/journal' },
      { label: 'Talk to a Professional Guide', route: '/support' },
    ],
    suggestions: ['Open My Daily Plan', 'Helpline resources', 'Log my mood'],
  },
  {
    theme: 'sleep',
    keywords: ['sleep', 'insomnia', 'awake', 'tired', 'exhausted', 'fatigue', 'night', 'restless'],
    replies: [
      'A restless mind at night is very common after busy or stressful days. A soft wind-down cue, like dimming screens, relaxing your shoulders, and trying 4-7-8 breathing in Calm Space, can help signal to your body that it is safe to rest.',
      'When sleep feels out of reach, try not to pressure yourself into sleeping. Rest still counts. You can try the relaxation timer or 4-7-8 breathing in Calm Space.',
    ],
    actions: [{ label: 'Open Calm Space', route: '/calm' }],
    suggestions: ['Try Calm Space timer', 'Write in Private Journal', 'Log my mood'],
  },
  {
    theme: 'positive',
    keywords: ['good', 'better', 'happy', 'calm', 'grateful', 'proud', 'peaceful', 'thank', 'thanks', 'nice'],
    replies: [
      "It's wonderful to notice moments of calm or gratitude! Taking 30 seconds to savor what went well helps you remember those bright spots on harder days too.",
      'Glad to hear that! Would you like to record this positive moment in your Daily Mood Tracker or save it in My Private Journal?',
    ],
    actions: [
      { label: 'Log Mood', route: '/mood' },
      { label: 'My Private Journal', route: '/journal' },
    ],
    suggestions: ['Log my mood today', 'Open Daily Wellness Plan'],
  },
  {
    theme: 'grounding',
    keywords: ['calm down', 'grounding', 'reset', 'relax', 'breathe', 'breathing'],
    replies: [
      'Let us take a quiet pause together: drop your shoulders, inhale slowly through your nose, and let your exhale last a little longer than your inhale. You can launch our breathing circle or 5-4-3-2-1 grounding anytime in Calm Space.',
    ],
    actions: [
      { label: 'Open Calm Space', route: '/calm' },
      { label: '5-4-3-2-1 Grounding', route: '/support#grounding' },
    ],
    suggestions: ['Open Calm Space', 'Log my mood'],
  },
];

export function generateDemoBotReply(userInput) {
  const normalized = userInput.toLowerCase().trim();

  // Safety-first check for crisis keywords
  const isCrisis = CRISIS_KEYWORDS.some((kw) => normalized.includes(kw));
  if (isCrisis) {
    return {
      isDemoLabel: true,
      isCrisisAlert: true,
      text: "I'm glad you spoke up, and your safety matters deeply. Because I am a simulated demo companion and not a clinician or emergency responder, please reach out right now to someone trained to support you:\n\n• India (Tele-MANAS 24/7 Toll-Free): Call 14416 or 1-800-891-4416\n• India (Vandrevala Foundation 24/7): Call +91 9999 666 555\n• US & Canada: Call or text 988 (24/7, free & confidential)\n• Worldwide Directory: Visit findahelpline.com\n\nYou do not have to carry this alone.",
      actions: [{ label: 'Open Crisis & Helpline Support', route: '/support' }],
      suggestions: ['View all helplines', 'Start 5-4-3-2-1 grounding'],
    };
  }

  for (const rule of THEME_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      const chosen = rule.replies[Math.floor(Math.random() * rule.replies.length)];
      return {
        isDemoLabel: true,
        isCrisisAlert: false,
        text: chosen,
        actions: rule.actions,
        suggestions: rule.suggestions,
      };
    }
  }

  // Warm empathetic fallback
  return {
    isDemoLabel: true,
    isCrisisAlert: false,
    text: 'Thank you for sharing that openly. Even when feelings are hard to put into neat labels, taking a moment to check in with yourself matters. This Demo AI offers supportive reflections, not medical diagnoses. Would you like to log how you feel today or browse a gentle wellness idea?',
    actions: [
      { label: 'Log Daily Mood', route: '/mood' },
      { label: 'Browse Wellness Ideas', route: '/wellness' },
    ],
    suggestions: ['I feel stressed about exams', 'Help me calm down', 'I just need a wellness tip'],
  };
}
