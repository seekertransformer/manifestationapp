import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAffirmations, generateStory, getMilestone, getStreakDays } from '../src/generator.js';

const profile = {
  name: 'Maya',
  tone: 'bold',
  goals: {
    love: 'a secure and joyful partnership',
    wealth: 'a thriving design studio',
    health: 'restful sleep and daily strength',
    purpose: 'teaching artists to trust their voice'
  }
};

test('generateStory returns a personalized second-person story', () => {
  const story = generateStory(profile, new Date('2026-05-18T12:00:00Z'));

  assert.equal(story.id, 'story-1779105600000');
  assert.match(story.title, /Maya/);
  assert.match(story.body, /You wake up/);
  assert.match(story.body, /a thriving design studio/);
});

test('generateAffirmations returns a daily set of 5 to 7 items', () => {
  const affirmations = generateAffirmations(profile, new Date('2026-05-18T12:00:00Z'));

  assert.equal(affirmations.dateKey, '2026-05-18');
  assert.ok(affirmations.items.length >= 5);
  assert.ok(affirmations.items.length <= 7);
  assert.match(affirmations.items[0], /Maya/);
});

test('getStreakDays counts consecutive completed gratitude days', () => {
  const entries = [
    { dateKey: '2026-05-16', items: ['a', 'b', 'c'] },
    { dateKey: '2026-05-17', items: ['a', 'b', 'c'] },
    { dateKey: '2026-05-18', items: ['a', 'b', 'c'] }
  ];

  assert.equal(getStreakDays(entries, new Date('2026-05-18T09:00:00Z')), 3);
  assert.equal(getMilestone(3), '3-day magnetic spark');
});
