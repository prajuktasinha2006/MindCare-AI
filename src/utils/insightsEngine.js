import { MOOD_OPTIONS } from '../data/wellnessData';

const DAY_MS = 86400000;

function getMoodMeta(moodId) {
  return MOOD_OPTIONS.find((m) => m.id === moodId) || MOOD_OPTIONS[2];
}

/**
 * Pure local pattern analysis over 7-day or 30-day check-ins.
 * Never diagnoses mental health conditions or predicts psychiatric disorders.
 */
export function analyzeEmotionalPatterns(moods = [], windowDays = 7) {
  const now = Date.now();
  const cutoff = now - windowDays * DAY_MS;

  const inWindow = moods.filter((m) => {
    const t = new Date(m.createdAt).getTime();
    return !Number.isNaN(t) && t >= cutoff;
  });

  const totalCount = inWindow.length;

  // Build mood distribution counts
  const moodCounts = MOOD_OPTIONS.map((opt) => ({
    ...opt,
    count: inWindow.filter((m) => m.moodId === opt.id).length,
  })).filter((item) => item.count > 0);

  moodCounts.sort((a, b) => b.count - a.count);

  // Build tag frequency and mood correlation map
  const tagStats = {};
  inWindow.forEach((entry) => {
    const meta = getMoodMeta(entry.moodId);
    const isHeavy = meta.score <= 2;
    const isUplifting = meta.score >= 4;
    (entry.tags || []).forEach((tag) => {
      if (!tagStats[tag]) {
        tagStats[tag] = { tag, total: 0, heavy: 0, uplifting: 0, moods: {} };
      }
      tagStats[tag].total += 1;
      if (isHeavy) tagStats[tag].heavy += 1;
      if (isUplifting) tagStats[tag].uplifting += 1;
      tagStats[tag].moods[meta.label] = (tagStats[tag].moods[meta.label] || 0) + 1;
    });
  });

  const rankedTags = Object.values(tagStats).sort((a, b) => b.total - a.total);

  // Build daily visualization series (7 daily buckets for 7d, or 4 weekly buckets / 30d bars for 30d)
  const timelineBuckets = [];
  if (windowDays <= 7) {
    for (let offset = 6; offset >= 0; offset -= 1) {
      const dayStart = new Date(now - offset * DAY_MS);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = dayStart.getTime() + DAY_MS;
      const dayEntries = inWindow.filter((m) => {
        const t = new Date(m.createdAt).getTime();
        return t >= dayStart.getTime() && t < dayEnd;
      });
      const avgScore = dayEntries.length
        ? dayEntries.reduce((s, e) => s + getMoodMeta(e.moodId).score, 0) / dayEntries.length
        : 0;
      const latestDayMood = dayEntries[0] ? getMoodMeta(dayEntries[0].moodId) : null;
      timelineBuckets.push({
        label: dayStart.toLocaleDateString(undefined, { weekday: 'short' }),
        subLabel: dayStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        count: dayEntries.length,
        avgScore,
        emoji: latestDayMood ? latestDayMood.emoji : '·',
      });
    }
  } else {
    // 4-week rolling breakdown over 30 days
    for (let w = 3; w >= 0; w -= 1) {
      const startMs = now - (w + 1) * 7.5 * DAY_MS;
      const endMs = now - w * 7.5 * DAY_MS;
      const weekEntries = inWindow.filter((m) => {
        const t = new Date(m.createdAt).getTime();
        return t >= startMs && t <= endMs;
      });
      const avgScore = weekEntries.length
        ? weekEntries.reduce((s, e) => s + getMoodMeta(e.moodId).score, 0) / weekEntries.length
        : 0;
      const topMood = weekEntries[0] ? getMoodMeta(weekEntries[0].moodId) : null;
      timelineBuckets.push({
        label: w === 0 ? 'This week' : `${w}w ago`,
        subLabel: `${weekEntries.length} logs`,
        count: weekEntries.length,
        avgScore,
        emoji: topMood ? topMood.emoji : '·',
      });
    }
  }

  const avgMoodScore = totalCount
    ? Number(
        (inWindow.reduce((sum, m) => sum + getMoodMeta(m.moodId).score, 0) / totalCount).toFixed(1)
      )
    : null;

  const insights = [];

  if (totalCount < 2) {
    insights.push({
      id: 'need-more-data',
      title: 'Building your personal baseline',
      observation: `You have ${totalCount} check-in in the past ${windowDays} days. Log at least 2 to 3 check-ins with context tags so local pattern observations can appear here.`,
      suggestionLabel: 'Log a mood check-in',
      suggestionRoute: '/mood',
      howGenerated: `Checked ${totalCount} local mood entries from the last ${windowDays} days. No external data or clinical diagnosis is used.`,
      tone: 'neutral',
    });
  } else {
    // 1. Primary recurring mood observation
    const topMood = moodCounts[0];
    const heavyCount = inWindow.filter((m) => getMoodMeta(m.moodId).score <= 2).length;
    const upliftingCount = inWindow.filter((m) => getMoodMeta(m.moodId).score >= 4).length;

    if (heavyCount > upliftingCount && heavyCount >= 2) {
      insights.push({
        id: 'recurring-heavy',
        title: 'A heavier stretch shows up in recent logs',
        observation: `Over the last ${windowDays} days, ${heavyCount} of your ${totalCount} check-ins reflected tense or low moods (most often ${topMood.emoji} ${topMood.label}). Giving yourself short pauses can help take the edge off.`,
        suggestionLabel: 'Open Calm Space',
        suggestionRoute: '/calm',
        howGenerated: `Counted ${heavyCount} check-ins rated tense/low out of ${totalCount} saved entries in the last ${windowDays} days.`,
        tone: 'clay',
      });
    } else {
      insights.push({
        id: 'recurring-steady',
        title: `${topMood.emoji} ${topMood.label} appears most often`,
        observation: `Across ${totalCount} check-ins in the past ${windowDays} days, ${topMood.label.toLowerCase()} showed up ${topMood.count} time${topMood.count > 1 ? 's' : ''}, with an overall check-in average of ${avgMoodScore} / 5.`,
        suggestionLabel: 'View My Daily Wellness Plan',
        suggestionRoute: '/plan',
        howGenerated: `Grouped ${totalCount} saved mood entries in the ${windowDays}-day window and calculated frequency and average score (${avgMoodScore}/5).`,
        tone: 'sage',
      });
    }

    // 2. Context tag observations
    const studyTag = rankedTags.find((t) => t.tag === 'Study / Exams');
    const workTag = rankedTags.find((t) => t.tag === 'Work');
    const sleepTag = rankedTags.find((t) => t.tag === 'Sleep');
    const movementTag = rankedTags.find((t) => t.tag === 'Movement' || t.tag === 'Quiet Time');
    const socialTag = rankedTags.find((t) => t.tag === 'Family & Friends' || t.tag === 'Social Media');

    if (studyTag && (studyTag.heavy >= 1 || studyTag.total >= 2)) {
      insights.push({
        id: 'tag-studies',
        title: 'Academic pressure is a recurring theme',
        observation: `Your recent check-ins show that academic pressure ("Study / Exams" tagged ${studyTag.total} time${studyTag.total > 1 ? 's' : ''}) is a recurring theme. Would you like to explore some relaxation and study-break activities?`,
        suggestionLabel: 'Explore Calm Space & breaks',
        suggestionRoute: '/calm',
        howGenerated: `Matched the "Study / Exams" context tag across ${studyTag.total} entries in your ${windowDays}-day local history.`,
        tone: 'clay',
      });
    } else if (workTag && (workTag.heavy >= 1 || workTag.total >= 2)) {
      insights.push({
        id: 'tag-work',
        title: 'Work demands keep showing up',
        observation: `"Work" appeared in ${workTag.total} check-ins over the past ${windowDays} days. Short boundary breaks and stepping away from screens may help protect your energy.`,
        suggestionLabel: 'Adjust My Daily Wellness Plan',
        suggestionRoute: '/plan',
        howGenerated: `Matched the "Work" context tag across ${workTag.total} entries in your ${windowDays}-day mood history.`,
        tone: 'clay',
      });
    }

    if (sleepTag && sleepTag.heavy >= 1) {
      insights.push({
        id: 'tag-sleep',
        title: 'Sleep and mood seem connected',
        observation: `"Sleep" was tagged alongside heavier moods in ${sleepTag.heavy} recent check-in${sleepTag.heavy > 1 ? 's' : ''}. Gentle evening wind-down habits and a quiet relaxation timer before bed may help.`,
        suggestionLabel: 'Try relaxation timer',
        suggestionRoute: '/calm',
        howGenerated: `Correlated the "Sleep" context tag with lower-energy mood check-ins across ${sleepTag.total} entries in the ${windowDays}-day window.`,
        tone: 'neutral',
      });
    }

    if (movementTag && movementTag.uplifting >= 1) {
      insights.push({
        id: 'tag-uplift',
        title: `${movementTag.tag} aligns with steadier moods`,
        observation: `Check-ins tagged with "${movementTag.tag}" lined up with calmer or brighter moods ${movementTag.uplifting} time${movementTag.uplifting > 1 ? 's' : ''}. Repeating small doses of this habit is worth keeping in your daily plan.`,
        suggestionLabel: 'Add to Daily Wellness Plan',
        suggestionRoute: '/plan',
        howGenerated: `Compared "${movementTag.tag}" occurrences (${movementTag.total}) against calm/radiant mood scores (${movementTag.uplifting} matches).`,
        tone: 'sage',
      });
    } else if (socialTag && socialTag.total >= 1) {
      insights.push({
        id: 'tag-social',
        title: 'Social moments are showing up in your week',
        observation: `You tagged "${socialTag.tag}" ${socialTag.total} time${socialTag.total > 1 ? 's' : ''}. Noticing which conversations energize or drain you can help you choose supportive company.`,
        suggestionLabel: 'Reflect in Private Journal',
        suggestionRoute: '/journal',
        howGenerated: `Counted "${socialTag.tag}" context tags in your saved ${windowDays}-day check-ins.`,
        tone: 'neutral',
      });
    }
  }

  return {
    windowDays,
    totalCount,
    avgMoodScore,
    moodCounts,
    rankedTags,
    timelineBuckets,
    insights: insights.slice(0, 4),
  };
}
