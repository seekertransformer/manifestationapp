const tonePalettes = {
  calm: {
    opening: 'softly and steadily',
    texture: 'warm light, easy breathing, and quiet certainty',
    command: 'allow'
  },
  bold: {
    opening: 'with electric confidence',
    texture: 'clear decisions, open doors, and undeniable momentum',
    command: 'claim'
  },
  spiritual: {
    opening: 'guided by a luminous inner knowing',
    texture: 'synchronicities, sacred timing, and protection',
    command: 'receive'
  },
  playful: {
    opening: 'with a grin that says life is on your side',
    texture: 'sparkling surprises, lucky timing, and delighted laughter',
    command: 'welcome'
  }
};

const categoryLabels = {
  love: 'love',
  wealth: 'wealth',
  health: 'health',
  purpose: 'purpose',
  custom: 'personal vision'
};

export function normalizeProfile(profile) {
  const goals = Object.fromEntries(
    Object.entries(profile.goals || {}).map(([key, value]) => [key, String(value || '').trim()])
  );

  return {
    name: String(profile.name || 'Creator').trim() || 'Creator',
    tone: tonePalettes[profile.tone] ? profile.tone : 'calm',
    goals
  };
}

export function getActiveGoals(profile) {
  const normalized = normalizeProfile(profile);
  return Object.entries(normalized.goals)
    .filter(([, value]) => value.length > 0)
    .map(([category, value]) => ({
      category,
      label: categoryLabels[category] || category,
      value
    }));
}

export function generateStory(profile, now = new Date()) {
  const normalized = normalizeProfile(profile);
  const goals = getActiveGoals(normalized);
  const palette = tonePalettes[normalized.tone];
  const goalSentences = goals.length
    ? goals.map(goal => `Your ${goal.label} vision is already taking form: ${goal.value}.`).join(' ')
    : 'Your desire is simple and powerful: you are available for a life that feels deeply, unmistakably yours.';

  const firstGoal = goals[0]?.value || 'the exact life you keep sensing is possible';

  return {
    id: `story-${now.getTime()}`,
    createdAt: now.toISOString(),
    title: `${normalized.name}'s ${capitalize(normalized.tone)} Reality Shift`,
    body: `You wake up ${palette.opening}, ${normalized.name}. Before your feet touch the floor, you feel it: today belongs to the version of you who already lives inside ${firstGoal}. The room seems to recognize your decision. There is ${palette.texture} around you.\n\nYou move through the morning as if the future has sent proof ahead of schedule. Messages arrive with perfect timing. Your body trusts the pace. Your mind chooses evidence over doubt. ${goalSentences}\n\nBy afternoon, you notice how naturally you ${palette.command} support. You do not chase; you align. You do not shrink; you expand. Every small action becomes a signal to the universe and to your own nervous system: this is safe, this is real, this is happening.\n\nTonight, you look back with gratitude. The day did not need to be flawless to be magical. It only needed you to keep saying yes to the identity that matches your desires. You rest knowing tomorrow can meet you even higher.`
  };
}

export function generateAffirmations(profile, now = new Date()) {
  const normalized = normalizeProfile(profile);
  const goals = getActiveGoals(normalized);
  const palette = tonePalettes[normalized.tone];
  const dateKey = now.toISOString().slice(0, 10);
  const focused = goals.slice(0, 4).map(goal => `I ${palette.command} aligned movement in ${goal.label}: ${goal.value}.`);

  return {
    dateKey,
    items: [
      `${normalized.name}, I am safe to become the person who has what I desire.`,
      'I notice evidence that life is supporting my next expansion.',
      ...focused,
      'My gratitude makes today magnetic.',
      'I take one grounded action and let momentum meet me.'
    ].slice(0, 7)
  };
}

export function getStreakDays(entries, now = new Date()) {
  const completedDays = new Set(
    entries
      .filter(entry => Array.isArray(entry.items) && entry.items.filter(Boolean).length >= 3)
      .map(entry => entry.dateKey)
  );

  let count = 0;
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  while (completedDays.has(cursor.toISOString().slice(0, 10))) {
    count += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return count;
}

export function getMilestone(streak) {
  if (streak >= 30) return '30-day reality architect';
  if (streak >= 14) return '14-day momentum portal';
  if (streak >= 7) return '7-day gratitude glow';
  if (streak >= 3) return '3-day magnetic spark';
  if (streak >= 1) return 'streak started';
  return 'write 3 gratitudes to begin';
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
