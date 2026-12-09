// Basecamp: flashcards, tasks, sessions and resources
// Progress is saved to Supabase (per Google account) when you are signed in,
// and to this browser only when you are not.

import { supabase } from './supabase.js';
import { decks } from './decks.js';

// ---- Spaced repetition -------------------------------------------------------
// Per card: n = right answers in a row, i = interval in days, d = due time (ms),
// e = ease x100 (drops each time Again is pressed, so lower = missed more),
// t = last rated time (ms). A card with no entry is new.
const DAY = 86400000;
const GOOD_STEPS = [3, 7, 14, 30, 60, 120];
const LOCAL_KEY = 'gd-progress.v1';
const THEME_KEY = 'gd-theme.v1';

const midnight = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

function nextState(prev, rating) {
  const c = prev ?? { n: 0, i: 0, d: 0, e: 250, t: 0 };
  const now = Date.now();
  if (rating === 'again') {
    return { n: 0, i: 0, e: Math.max(130, c.e - 20), d: now + 10 * 60000, t: now };
  }
  let n = c.n;
  let i = c.i;
  i = n < GOOD_STEPS.length ? Math.max(GOOD_STEPS[n], i + 1) : Math.round(i * 2);
  n += 1;
  return { n, i, e: c.e, d: midnight() + i * DAY, t: now };
}

function previewInterval(prev, rating) {
  const s = nextState(prev, rating);
  if (s.i === 0) return '10 min';
  return s.i < 30 ? s.i + 'd' : Math.round(s.i / 30) + 'mo';
}

// ---- Tiny DOM helpers --------------------------------------------------------
const $ = (id) => document.getElementById(id);

// ---- App state ---------------------------------------------------------------
const app = {
  deckId: decks[0].id,
  mode: 'study',
  flipped: false,
  pos: 0,
  order: null,
  progress: {},          // deckId -> { cardIndex: {n,i,d,e,t} }
  session: null,
  saving: false,
  loadError: '',
};

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function writeLocal() {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(app.progress));
  } catch {
    /* storage full or blocked: ignore */
  }
}

// ---- Supabase progress -------------------------------------------------------
async function loadCloudProgress(userId) {
  const { data, error } = await supabase
    .from('card_state')
    .select('deck,card_index,n,i,d,e,t')
    .eq('user_id', userId);
  if (error) throw error;
  const out = {};
  for (const row of data || []) {
    out[row.deck] = out[row.deck] || {};
    out[row.deck][row.card_index] = { n: row.n, i: row.i, d: Number(row.d), e: row.e, t: Number(row.t) };
  }
  return out;
}

async function pushRows(rows) {
  if (!rows.length || !app.session) return;
  const { error } = await supabase.from('card_state').upsert(rows, { onConflict: 'user_id,deck,card_index' });
  if (error) throw error;
}

function rowFor(deckId, index, s) {
  return {
    user_id: app.session.user.id,
    deck: deckId,
    card_index: index,
    n: s.n, i: s.i, d: s.d, e: s.e, t: s.t,
    updated_at: new Date().toISOString(),
  };
}

// Upload anything studied on this device before signing in, so nothing is lost.
async function mergeLocalIntoCloud() {
  const local = readLocal();
  const rows = [];
  for (const [deckId, cards] of Object.entries(local)) {
    for (const [index, s] of Object.entries(cards)) {
      const known = app.progress[deckId]?.[index];
      if (!known || (s.t || 0) > (known.t || 0)) {
        rows.push(rowFor(deckId, Number(index), s));
      }
    }
  }
  if (rows.length) await pushRows(rows);
}

function setStatus(text, isError = false) {
  const el = $('save-status');
  el.textContent = text;
  el.classList.toggle('error', isError);
}

async function saveRating(deckId, index, state) {
  app.progress[deckId] = app.progress[deckId] || {};
  app.progress[deckId][index] = state;
  if (!app.session) {
    writeLocal();
    setStatus('Saved on this device');
    return;
  }
  setStatus('Saving…');
  try {
    await pushRows([rowFor(deckId, index, state)]);
    setStatus('Saved to your account');
  } catch (err) {
    console.error(err);
    setStatus('Not saved — check connection', true);
  }
}

// ---- Rendering ---------------------------------------------------------------
function deckStats(deck) {
  const st = app.progress[deck.id] || {};
  const now = Date.now();
  let due = 0, fresh = 0, later = 0;
  deck.cards.forEach((_, i) => {
    const c = st[i];
    if (!c) fresh += 1;
    else if (c.d <= now) due += 1;
    else later += 1;
  });
  return { due, fresh, later, total: deck.cards.length };
}

function buildDeckSelect() {
  const sel = $('deck-select');
  sel.innerHTML = '';
  let optgroup = null;
  for (const deck of decks) {
    if (!optgroup || optgroup.label !== deck.group) {
      optgroup = document.createElement('optgroup');
      optgroup.label = deck.group;
      sel.appendChild(optgroup);
    }
    const s = deckStats(deck);
    const opt = document.createElement('option');
    opt.value = deck.id;
    opt.textContent = `${deck.title} (${s.due + s.fresh} to do)`;
    optgroup.appendChild(opt);
  }
  sel.value = app.deckId;
}

function currentQueue() {
  const deck = decks.find((d) => d.id === app.deckId);
  const st = app.progress[deck.id] || {};
  const now = Date.now();
  const idxs = deck.cards.map((_, i) => i);
  const due = idxs.filter((i) => st[i] && st[i].d <= now).sort((a, b) => st[a].e - st[b].e || st[a].d - st[b].d);
  const fresh = idxs.filter((i) => !st[i]);
  return [...due, ...fresh];
}

function currentList() {
  const deck = decks.find((d) => d.id === app.deckId);
  if (app.mode === 'study') return currentQueue();
  if (app.order && app.order.length === deck.cards.length) return app.order;
  return deck.cards.map((_, i) => i);
}

function cardLabel(c) {
  if (!c) return 'new';
  const now = Date.now();
  if (c.d <= now) return 'due';
  const mins = Math.round((c.d - now) / 60000);
  if (mins < 60) return `back in ${Math.max(1, mins)} min`;
  const hours = Math.round(mins / 60);
  if (hours < 20) return `back in ${hours} h`;
  return `next in ${Math.ceil((c.d - now) / DAY)}d`;
}

function render() {
  const deck = decks.find((d) => d.id === app.deckId);
  const stats = deckStats(deck);
  $('deck-stats').textContent = `${stats.due} due · ${stats.fresh} new · ${stats.later} scheduled · ${stats.total} cards`;

  const isStudy = app.mode === 'study';
  $('mode-study').classList.toggle('active', isStudy);
  $('mode-browse').classList.toggle('active', !isStudy);

  const list = currentList();
  const at = isStudy ? 0 : Math.min(app.pos, Math.max(list.length - 1, 0));
  const index = list[at];
  const card = index === undefined ? null : deck.cards[index];
  const state = index === undefined ? undefined : (app.progress[deck.id] || {})[index];

  $('empty-note').hidden = Boolean(card);
  $('show-btn').hidden = !card || app.flipped;
  $('rate-row').hidden = !card || !app.flipped;
  $('browse-row').hidden = isStudy || !card;

  if (!card) {
    $('card-side').textContent = 'Deck';
    $('card-text').textContent = 'All done for now';
    $('card-meta').textContent = '';
    return;
  }

  $('card-side').textContent = app.flipped ? 'Answer' : 'Question';
  $('card-text').textContent = app.flipped ? card[1] : card[0];
  $('card-meta').textContent = `${isStudy ? list.length + ' left in this deck' : at + 1 + ' of ' + list.length} · ${cardLabel(state)}`;

  $('again-btn').textContent = `Again · ${previewInterval(state, 'again')}`;
  $('good-btn').textContent = `Got it · ${previewInterval(state, 'good')}`;
}

// ---- Actions -----------------------------------------------------------------
function rate(rating) {
  const deck = decks.find((d) => d.id === app.deckId);
  const list = currentList();
  const at = app.mode === 'study' ? 0 : Math.min(app.pos, Math.max(list.length - 1, 0));
  const index = list[at];
  if (index === undefined) return;
  const state = (app.progress[deck.id] || {})[index];
  const updated = nextState(state, rating);
  app.flipped = false;
  if (app.mode === 'browse' && at < list.length - 1) app.pos = at + 1;
  render();
  buildDeckSelect();
  void saveRating(deck.id, index, updated);
}

function pickDeck(id) {
  app.deckId = id;
  app.pos = 0;
  app.flipped = false;
  app.order = null;
  render();
  buildDeckSelect();
}

function setMode(mode) {
  app.mode = mode;
  app.pos = 0;
  app.flipped = false;
  render();
}

async function resetDeck() {
  const deck = decks.find((d) => d.id === app.deckId);
  const ok = window.confirm(`Reset all progress in "${deck.title}"? This clears ratings for its ${deck.cards.length} cards.`);
  if (!ok) return;
  delete app.progress[deck.id];
  if (app.session) {
    setStatus('Resetting…');
    const { error } = await supabase.from('card_state').delete().eq('user_id', app.session.user.id).eq('deck', deck.id);
    if (error) setStatus('Reset failed — check connection', true);
    else setStatus('Deck reset');
  } else {
    writeLocal();
    setStatus('Deck reset on this device');
  }
  app.pos = 0;
  app.flipped = false;
  render();
  buildDeckSelect();
}

// ---- Auth --------------------------------------------------------------------
function renderAuth() {
  const signedIn = Boolean(app.session);
  $('signin-note').hidden = signedIn;
  $('account-bar').hidden = !signedIn;
  $('auth-btn').hidden = signedIn;
  if (signedIn) {
    $('account-email').textContent = app.session.user.email || 'Signed in';
    setStatus('Synced');
  }
}

async function signIn() {
  const redirectTo = window.location.origin + window.location.pathname;
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
  if (error) setStatus('Sign-in failed: ' + error.message, true);
}

async function signOut() {
  await supabase.auth.signOut();
  app.session = null;
  window.dispatchEvent(new CustomEvent('gd:auth', { detail: { session: null } }));
  app.progress = readLocal();
  renderAuth();
  render();
  buildDeckSelect();
}

async function bootAuth() {
  const { data } = await supabase.auth.getSession();
  app.session = data.session || null;
  window.dispatchEvent(new CustomEvent('gd:auth', { detail: { session: app.session } }));
  renderAuth();

  if (app.session) {
    try {
      const local = readLocal();
      app.progress = await loadCloudProgress(app.session.user.id);
      // keep the device copy as a merge source, then clear it
      if (Object.keys(local).length) {
        await mergeLocalIntoCloud();
        app.progress = await loadCloudProgress(app.session.user.id);
        localStorage.removeItem(LOCAL_KEY);
      }
    } catch (err) {
      console.error(err);
      app.loadError = err.message;
      setStatus('Could not load your saved progress', true);
    }
  } else {
    app.progress = readLocal();
  }

  render();
  buildDeckSelect();

  supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_IN' && session && !app.session) {
      app.session = session;
      window.dispatchEvent(new CustomEvent('gd:auth', { detail: { session } }));
      renderAuth();
      try {
        const local = readLocal();
        app.progress = await loadCloudProgress(session.user.id);
        if (Object.keys(local).length) {
          await mergeLocalIntoCloud();
          app.progress = await loadCloudProgress(session.user.id);
          localStorage.removeItem(LOCAL_KEY);
        }
        setStatus('Synced');
      } catch (err) {
        console.error(err);
        setStatus('Could not load your saved progress', true);
      }
      render();
      buildDeckSelect();
    }
  });
}

// ---- Theme -------------------------------------------------------------------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('theme-btn').textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

function initTheme() {
  let theme = 'light';
  try {
    theme = localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    /* ignore */
  }
  applyTheme(theme);
}

// ---- Wire up -----------------------------------------------------------------
initTheme();

$('theme-btn').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* ignore */
  }
});

window.addEventListener('gd:open-flashcards', (e) => {
  const deck = decks.find((d) => d.group === e.detail?.group);
  if (deck) pickDeck(deck.id);
});
$('deck-select').addEventListener('change', (e) => pickDeck(e.target.value));
$('mode-study').addEventListener('click', () => setMode('study'));
$('mode-browse').addEventListener('click', () => setMode('browse'));
$('card').addEventListener('click', () => {
  app.flipped = !app.flipped;
  render();
});
$('show-btn').addEventListener('click', () => {
  app.flipped = true;
  render();
});
$('again-btn').addEventListener('click', () => rate('again'));
$('good-btn').addEventListener('click', () => rate('good'));
$('prev-btn').addEventListener('click', () => {
  app.flipped = false;
  app.pos = Math.max(app.pos - 1, 0);
  render();
});
$('next-btn').addEventListener('click', () => {
  const list = currentList();
  app.flipped = false;
  app.pos = Math.min(app.pos + 1, Math.max(list.length - 1, 0));
  render();
});
$('shuffle-btn').addEventListener('click', () => {
  const deck = decks.find((d) => d.id === app.deckId);
  const order = deck.cards.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  app.order = order;
  app.pos = 0;
  app.flipped = false;
  render();
});
$('reset-btn').addEventListener('click', () => void resetDeck());
$('signin-btn').addEventListener('click', () => void signIn());
$('auth-btn').addEventListener('click', () => void signIn());
$('signout-btn').addEventListener('click', () => void signOut());

// Refresh "due" counts while the page stays open.
setInterval(() => {
  if (document.visibilityState === 'visible') render();
}, 60000);

void bootAuth();
