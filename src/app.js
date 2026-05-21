import './styles.css';
import { generateAffirmations, generateStory, getMilestone, getStreakDays } from './generator.js';

const storageKey = 'manifest-anything-state-v1';
const todayKey = new Date().toISOString().slice(0, 10);

const defaultState = {
  profile: {
    name: '',
    tone: 'calm',
    goals: {
      love: '',
      wealth: '',
      health: '',
      purpose: '',
      custom: ''
    }
  },
  stories: [],
  affirmations: null,
  journal: []
};

const memory = loadState();

function loadState() {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return structuredClone(defaultState);

  const parsed = JSON.parse(stored);
  return {
    ...structuredClone(defaultState),
    ...parsed,
    profile: {
      ...structuredClone(defaultState.profile),
      ...(parsed.profile || {}),
      goals: {
        ...structuredClone(defaultState.profile.goals),
        ...(parsed.profile?.goals || {})
      }
    }
  };
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(memory));
}

function setView(view) {
  document.querySelectorAll('[data-view]').forEach(section => {
    section.classList.toggle('hidden', section.dataset.view !== view);
  });

  document.querySelectorAll('[data-tab]').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === view);
  });
}

function syncProfileFromForm() {
  const form = document.querySelector('#profile-form');
  const data = new FormData(form);
  memory.profile.name = data.get('name');
  memory.profile.tone = data.get('tone');
  Object.keys(memory.profile.goals).forEach(goal => {
    memory.profile.goals[goal] = data.get(goal);
  });
  saveState();
}

function ensureDailyAffirmations() {
  if (!memory.affirmations || memory.affirmations.dateKey !== todayKey) {
    memory.affirmations = generateAffirmations(memory.profile);
    saveState();
  }
}

function createStory() {
  syncProfileFromForm();
  const story = generateStory(memory.profile);
  memory.stories = [story, ...memory.stories].slice(0, 12);
  saveState();
  render();
  setView('story');
}

function refreshAffirmations() {
  syncProfileFromForm();
  memory.affirmations = generateAffirmations(memory.profile);
  saveState();
  renderAffirmations();
}

function saveJournal() {
  const items = [...document.querySelectorAll('[data-gratitude]')].map(input => input.value.trim());
  const existingIndex = memory.journal.findIndex(entry => entry.dateKey === todayKey);
  const entry = { dateKey: todayKey, items };

  if (existingIndex >= 0) {
    memory.journal[existingIndex] = entry;
  } else {
    memory.journal.push(entry);
  }

  saveState();
  renderStats();
  document.querySelector('#journal-notice').textContent = items.filter(Boolean).length >= 3
    ? 'Streak counted for today. Your gratitude is logged.'
    : 'Add at least 3 gratitude entries to count today.';
}

function playStory() {
  const story = memory.stories[0];
  const button = document.querySelector('#play-story');

  if (!story) return;

  if ('speechSynthesis' in window && speechSynthesis.speaking) {
    speechSynthesis.cancel();
    button.textContent = '▶';
    return;
  }

  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(story.body);
    utterance.rate = 0.92;
    utterance.pitch = 1.02;
    utterance.onend = () => {
      button.textContent = '▶';
    };
    button.textContent = 'Ⅱ';
    speechSynthesis.speak(utterance);
  } else {
    button.textContent = 'Read';
  }
}

function renderProfileForm() {
  document.querySelector('#name').value = memory.profile.name;
  document.querySelector('#tone').value = memory.profile.tone;
  Object.entries(memory.profile.goals).forEach(([goal, value]) => {
    document.querySelector(`#${goal}`).value = value;
  });
}

function renderStory() {
  const story = memory.stories[0];
  document.querySelector('#story-title').textContent = story?.title || 'Your first immersive story is waiting';
  document.querySelector('#story-body').textContent = story?.body || 'Complete your onboarding details, then generate a personalized 2nd-person manifestation narrative.';
  document.querySelector('#story-date').textContent = story ? new Date(story.createdAt).toLocaleDateString() : 'Not generated yet';
  document.querySelector('#play-story').disabled = !story;
}

function renderAffirmations() {
  ensureDailyAffirmations();
  const list = document.querySelector('#affirmation-list');
  list.innerHTML = memory.affirmations.items.map(item => `<li>${escapeHtml(item)}</li>`).join('');
  document.querySelector('#affirmation-date').textContent = memory.affirmations.dateKey;
}

function renderLibrary() {
  const library = document.querySelector('#library-list');
  library.innerHTML = memory.stories.length
    ? memory.stories.map(story => `
      <article class="story-item">
        <strong>${escapeHtml(story.title)}</strong>
        <small>${new Date(story.createdAt).toLocaleString()}</small>
        <button class="ghost" data-load-story="${story.id}">Open story</button>
      </article>
    `).join('')
    : '<p>No saved stories yet. Generate one to start your library.</p>';
}

function renderJournal() {
  const entry = memory.journal.find(item => item.dateKey === todayKey);
  document.querySelectorAll('[data-gratitude]').forEach((input, index) => {
    input.value = entry?.items?.[index] || '';
  });
}

function renderStats() {
  const streak = getStreakDays(memory.journal);
  document.querySelector('#streak-count').textContent = streak;
  document.querySelector('#milestone').textContent = getMilestone(streak);
  document.querySelector('#saved-count').textContent = memory.stories.length;
  document.querySelector('#offline-status').textContent = navigator.onLine ? 'Online + cached' : 'Offline ready';
}

function render() {
  renderProfileForm();
  renderStory();
  renderAffirmations();
  renderLibrary();
  renderJournal();
  renderStats();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function boot() {
  document.querySelector('#app').innerHTML = `
    <main class="app-shell">
      <section class="hero">
        <div class="hero-card">
          <span class="kicker">Manifest Anything</span>
          <h1>Your future, narrated into now.</h1>
          <p>Onboard with your name, desires, and tone. Generate immersive audio-style stories, daily affirmations, a gratitude streak, and an offline-ready library of saved manifestations.</p>
          <div class="hero-actions">
            <button class="primary" data-jump="onboarding">Start onboarding</button>
            <button class="secondary" data-jump="story">Generate story</button>
          </div>
        </div>
        <aside class="status-card hero-card">
          <div class="stat"><span>Gratitude streak</span><strong id="streak-count">0</strong></div>
          <div class="stat"><span>Milestone</span><strong id="milestone">Begin</strong></div>
          <div class="stat"><span>Saved stories</span><strong id="saved-count">0</strong></div>
          <div class="stat"><span>Offline cache</span><strong id="offline-status">Ready</strong></div>
        </aside>
      </section>

      <section class="grid">
        <aside class="panel stack" id="onboarding">
          <div>
            <span class="kicker">Onboarding</span>
            <h2>Tell the app what you are calling in.</h2>
            <p>Your details stay in this browser and power the in-memory story, affirmation, library, and streak experience.</p>
          </div>
          <form id="profile-form" class="stack">
            <label>Name<input id="name" name="name" placeholder="Avery" /></label>
            <label>Tone
              <select id="tone" name="tone">
                <option value="calm">Calm</option>
                <option value="bold">Bold</option>
                <option value="spiritual">Spiritual</option>
                <option value="playful">Playful</option>
              </select>
            </label>
            <div class="goal-grid">
              <label>Love<textarea id="love" name="love" placeholder="A relationship that feels safe, passionate, and honest"></textarea></label>
              <label>Wealth<textarea id="wealth" name="wealth" placeholder="Consistent $20k months doing aligned work"></textarea></label>
              <label>Health<textarea id="health" name="health" placeholder="Energized mornings and a strong, flexible body"></textarea></label>
              <label>Purpose<textarea id="purpose" name="purpose" placeholder="A creative business that helps people heal"></textarea></label>
            </div>
            <label>Anything else<textarea id="custom" name="custom" placeholder="Dream home, travel, confidence, community..."></textarea></label>
            <button class="primary" type="button" id="generate-story">Generate my story</button>
          </form>
        </aside>

        <section class="panel">
          <nav class="tabs" aria-label="App sections">
            <button class="tab active" data-tab="story">Story</button>
            <button class="tab" data-tab="affirmations">Affirmations</button>
            <button class="tab" data-tab="journal">Gratitude</button>
            <button class="tab" data-tab="library">Library</button>
          </nav>

          <div data-view="story" class="story-player">
            <span class="kicker" id="story-date">Not generated yet</span>
            <h2 id="story-title">Your first immersive story is waiting</h2>
            <div class="playbar">
              <button id="play-story" class="play-button" aria-label="Play story">▶</button>
              <div class="progress-track" aria-hidden="true"><div class="progress-fill"></div></div>
              <span>Read-along</span>
            </div>
            <article class="read-along" id="story-body"></article>
          </div>

          <div data-view="affirmations" class="hidden stack">
            <div>
              <span class="kicker">Daily affirmations · <span id="affirmation-date"></span></span>
              <h2>5–7 tailored reminders for today.</h2>
            </div>
            <ul class="list" id="affirmation-list"></ul>
            <button class="secondary" id="refresh-affirmations">Refresh today's set</button>
          </div>

          <div data-view="journal" class="hidden stack">
            <div>
              <span class="kicker">Gratitude journal</span>
              <h2>Write 3 entries to count today.</h2>
            </div>
            <div class="journal-grid">
              <label>1<textarea data-gratitude placeholder="I am grateful for..."></textarea></label>
              <label>2<textarea data-gratitude placeholder="I appreciate..."></textarea></label>
              <label>3<textarea data-gratitude placeholder="Today showed me..."></textarea></label>
            </div>
            <button class="primary" id="save-journal">Save gratitude</button>
            <p class="notice" id="journal-notice">Your streak updates when all 3 entries are filled.</p>
          </div>

          <div data-view="library" class="hidden stack">
            <div>
              <span class="kicker">Story library + progress</span>
              <h2>Saved narratives for offline reading.</h2>
              <p>Regenerate as your goals evolve. The newest story is always loaded into the player.</p>
            </div>
            <div id="library-list" class="stack"></div>
          </div>
        </section>
      </section>
    </main>
  `;

  document.querySelectorAll('[data-tab]').forEach(tab => tab.addEventListener('click', () => setView(tab.dataset.tab)));
  document.querySelectorAll('[data-jump]').forEach(button => button.addEventListener('click', () => {
    document.querySelector('#onboarding').scrollIntoView({ behavior: 'smooth' });
    setView(button.dataset.jump === 'story' ? 'story' : 'story');
  }));
  document.querySelector('#generate-story').addEventListener('click', createStory);
  document.querySelector('#refresh-affirmations').addEventListener('click', refreshAffirmations);
  document.querySelector('#save-journal').addEventListener('click', saveJournal);
  document.querySelector('#play-story').addEventListener('click', playStory);
  document.querySelector('#library-list').addEventListener('click', event => {
    const storyId = event.target.dataset.loadStory;
    if (!storyId) return;
    const index = memory.stories.findIndex(story => story.id === storyId);
    if (index > 0) {
      const [story] = memory.stories.splice(index, 1);
      memory.stories.unshift(story);
      saveState();
      renderStory();
      renderLibrary();
    }
    setView('story');
  });
  window.addEventListener('online', renderStats);
  window.addEventListener('offline', renderStats);

  render();
}

boot();
