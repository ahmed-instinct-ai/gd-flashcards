// Study sessions: a plain stopwatch with pause, saved to Supabase per user.
// Start it here, or from chat (Instinct starts and stops it in this account).
// A forgotten timer auto-stops at 3 hours and asks whether you are still going.

import { supabase } from './supabase.js';

const $ = (id) => document.getElementById(id);
const TIMER_KEY = 'gd-timer.v1';
const HOUR_MS = 3600000;
const AUTO_STOP_MS = 3 * HOUR_MS;

const state = {
  session: null,
  sessions: null,       // saved sessions for the list
  timer: null,          // {id, startedAt, pausedMs, pausedAt, limitMs, source}
  tick: null,
  finishing: false,
};

// ---- helpers -----------------------------------------------------------------
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function gate(view) {
  const box = el('div', 'note');
  const p = el('p');
  p.appendChild(el('strong', '', 'Sign in with Google'));
  p.appendChild(document.createTextNode(' (top right) to record study sessions. They are saved to your account, so they stay on every device.'));
  box.appendChild(p);
  view.replaceChildren(box);
}

function readTimer() {
  try {
    return JSON.parse(localStorage.getItem(TIMER_KEY) || 'null');
  } catch {
    return null;
  }
}

function writeTimer(t) {
  try {
    if (t) localStorage.setItem(TIMER_KEY, JSON.stringify(t));
    else localStorage.removeItem(TIMER_KEY);
  } catch {
    /* ignore */
  }
}

function elapsedMs(t) {
  const end = t.pausedAt ? t.pausedAt : Date.now();
  return Math.max(0, end - t.startedAt - t.pausedMs);
}

function clock(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h + ':' + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
}

function human(ms) {
  const mins = Math.round(ms / 60000);
  if (mins < 1) return 'under a minute';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return m + ' min';
  return h + 'h' + (m ? ' ' + m + 'm' : '');
}

function fmtWhen(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfWeek() {
  const d = startOfToday();
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - day);
  return d;
}

// ---- data --------------------------------------------------------------------
async function loadSessions() {
  const { data, error } = await supabase
    .from('sessions')
    .select('id,subject,category,started_at,ended_at,paused_seconds,duration_seconds,status,source')
    .order('started_at', { ascending: false })
    .limit(60);
  if (error) throw error;
  return data || [];
}

// A session started from chat stays open in the account; adopt it here.
async function findOpenRemote() {
  const { data, error } = await supabase
    .from('sessions')
    .select('id,started_at,source')
    .eq('status', 'open')
    .order('started_at', { ascending: false })
    .limit(1);
  if (error) throw error;
  return (data && data[0]) || null;
}

async function startSession() {
  const startedAt = Date.now();
  const { data, error } = await supabase
    .from('sessions')
    .insert({
      user_id: state.session.user.id,
      subject: '',
      category: 'study',
      started_at: new Date(startedAt).toISOString(),
      status: 'open',
      source: 'site',
    })
    .select('id')
    .single();
  if (error) throw error;
  state.timer = { id: data.id, startedAt, pausedMs: 0, pausedAt: null, limitMs: AUTO_STOP_MS, source: 'site' };
  writeTimer(state.timer);
  state.finishing = false;
  render();
  startTick();
}

async function saveSession(subject, category) {
  const t = state.timer;
  if (!t) return;
  const duration = Math.round(elapsedMs(t) / 1000);
  const { error } = await supabase
    .from('sessions')
    .update({
      ended_at: new Date().toISOString(),
      duration_seconds: duration,
      paused_seconds: Math.round(t.pausedMs / 1000),
      subject: subject || 'Study session',
      category: category || 'study',
      status: 'done',
    })
    .eq('id', t.id);
  if (error) throw error;
  state.timer = null;
  state.finishing = false;
  writeTimer(null);
  stopTick();
  state.sessions = await loadSessions();
  render();
}

async function discardSession() {
  const t = state.timer;
  if (!t) return;
  const { error } = await supabase.from('sessions').delete().eq('id', t.id);
  if (error) throw error;
  state.timer = null;
  state.finishing = false;
  writeTimer(null);
  stopTick();
  render();
}

// ---- ticking -----------------------------------------------------------------
function startTick() {
  stopTick();
  state.tick = setInterval(() => {
    const t = state.timer;
    if (!t) return;
    const clockEl = $('sess-clock');
    if (clockEl) clockEl.textContent = clock(elapsedMs(t));
    if (!t.pausedAt && elapsedMs(t) >= t.limitMs) {
      t.pausedAt = t.startedAt + t.pausedMs + t.limitMs;
      writeTimer(t);
      state.finishing = true;
      render();
    }
  }, 1000);
}

function stopTick() {
  if (state.tick) clearInterval(state.tick);
  state.tick = null;
}

// ---- view --------------------------------------------------------------------
function render() {
  const view = $('view-sessions');
  if (!view) return;
  if (!state.session) return gate(view);

  const t = state.timer;
  view.replaceChildren();

  const head = el('div', 'view-head');
  head.appendChild(el('h2', 'view-title', 'Sessions'));
  head.appendChild(el('p', 'muted small', 'A plain stopwatch for study time. Start it here, or say "studying" in chat and Instinct starts it for you; say "done" and it stops. A forgotten timer auto-stops at 3 hours and asks if you were still going.'));
  view.appendChild(head);

  const card = el('div', 'timer-card');
  const clockEl = el('div', 'timer-clock', t ? clock(elapsedMs(t)) : '0:00:00');
  clockEl.id = 'sess-clock';
  card.appendChild(clockEl);

  let noteText = 'Not running.';
  if (t) {
    noteText = t.pausedAt
      ? 'Paused.'
      : 'Running since ' + fmtWhen(new Date(t.startedAt).toISOString()) + (t.source === 'instinct' ? ' (started from chat)' : '');
  }
  card.appendChild(el('p', 'muted small', noteText));

  const row = el('div', 'timer-actions');
  if (!t) {
    const start = el('button', 'btn btn-primary btn-wide', 'Start');
    start.type = 'button';
    start.addEventListener('click', async () => {
      start.disabled = true;
      try {
        await startSession();
      } catch (e) {
        start.disabled = false;
        alert('Could not start: ' + e.message);
      }
    });
    row.appendChild(start);
  } else if (!state.finishing) {
    const pause = el('button', 'btn btn-secondary', t.pausedAt ? 'Resume' : 'Pause');
    pause.type = 'button';
    pause.addEventListener('click', () => {
      if (t.pausedAt) {
        t.pausedMs += Date.now() - t.pausedAt;
        t.pausedAt = null;
        writeTimer(t);
        startTick();
      } else {
        t.pausedAt = Date.now();
        writeTimer(t);
        stopTick();
      }
      render();
    });
    const stop = el('button', 'btn btn-primary', 'Stop');
    stop.type = 'button';
    stop.addEventListener('click', () => {
      if (!t.pausedAt) {
        t.pausedAt = Date.now();
        writeTimer(t);
      }
      stopTick();
      state.finishing = true;
      render();
    });
    row.appendChild(pause);
    row.appendChild(stop);
  }
  card.appendChild(row);

  if (state.finishing && t) {
    const box = el('div', 'finish-box');
    box.appendChild(el('p', '', 'Session length: ' + human(elapsedMs(t)) + '. What was it?'));
    const input = el('input', 'input');
    input.type = 'text';
    input.placeholder = 'Subject (e.g. GYN402 lecture, German)';
    input.value = '';
    box.appendChild(input);

    let picked = 'study';
    const seg = el('div', 'segmented');
    for (const [key, label] of [['study', 'Study'], ['work', 'Work']]) {
      const b = el('button', 'seg' + (key === picked ? ' active' : ''), label);
      b.type = 'button';
      b.addEventListener('click', () => {
        picked = key;
        for (const other of seg.querySelectorAll('.seg')) other.classList.remove('active');
        b.classList.add('active');
      });
      seg.appendChild(b);
    }
    box.appendChild(seg);

    const save = el('button', 'btn btn-primary btn-wide', 'Save session');
    save.type = 'button';
    save.addEventListener('click', async () => {
      save.disabled = true;
      try {
        await saveSession(input.value.trim(), picked);
      } catch (e) {
        save.disabled = false;
        alert('Could not save: ' + e.message);
      }
    });
    box.appendChild(save);

    const actions = el('div', 'finish-links');
    if (t.pausedAt && elapsedMs(t) >= t.limitMs - 1000) {
      const keep = el('button', 'btn btn-ghost btn-small', 'Still going, keep counting');
      keep.type = 'button';
      keep.addEventListener('click', () => {
        t.limitMs += AUTO_STOP_MS;
        t.pausedMs += Date.now() - t.pausedAt;
        t.pausedAt = null;
        writeTimer(t);
        state.finishing = false;
        startTick();
        render();
      });
      actions.appendChild(keep);
    }
    const discard = el('button', 'btn btn-ghost btn-small', 'Discard');
    discard.type = 'button';
    discard.addEventListener('click', async () => {
      try {
        await discardSession();
      } catch (e) {
        alert('Could not discard: ' + e.message);
      }
    });
    actions.appendChild(discard);
    box.appendChild(actions);
    card.appendChild(box);
  }

  view.appendChild(card);

  // totals + list
  const saved = state.sessions || [];
  const today = startOfToday().getTime();
  const week = startOfWeek().getTime();
  let todayMs = 0;
  let weekMs = 0;
  for (const s of saved) {
    if (s.status !== 'done' || !s.duration_seconds) continue;
    const started = new Date(s.started_at).getTime();
    if (started >= today) todayMs += s.duration_seconds * 1000;
    if (started >= week) weekMs += s.duration_seconds * 1000;
  }

  const totals = el('div', 'session-totals');
  const t1 = el('div', 'total-box');
  t1.appendChild(el('div', 'total-value', human(todayMs)));
  t1.appendChild(el('div', 'muted small', 'Today'));
  const t2 = el('div', 'total-box');
  t2.appendChild(el('div', 'total-value', human(weekMs)));
  t2.appendChild(el('div', 'muted small', 'This week'));
  totals.appendChild(t1);
  totals.appendChild(t2);
  view.appendChild(totals);

  view.appendChild(el('h3', 'task-group-title', 'Recent sessions'));
  if (!saved.length) {
    view.appendChild(el('p', 'muted small', 'No sessions saved yet.'));
  } else {
    for (const s of saved.slice(0, 20)) {
      const rowEl = el('div', 'session-row');
      const left = el('div', 'session-main');
      left.appendChild(el('div', 'session-subject', s.subject || 'Study session'));
      left.appendChild(el('div', 'muted small', fmtWhen(s.started_at) + (s.source === 'instinct' ? ' · from chat' : '')));
      rowEl.appendChild(left);
      const right = el('div', 'session-right');
      right.appendChild(el('span', 'session-dur', s.status === 'open' ? 'running' : human((s.duration_seconds || 0) * 1000)));
      const tag = el('span', 'tag tag-' + (s.category || 'study'), s.category === 'work' ? 'Work' : 'Study');
      right.appendChild(tag);
      rowEl.appendChild(right);
      view.appendChild(rowEl);
    }
  }
}

// ---- wiring ------------------------------------------------------------------
async function refresh() {
  const view = $('view-sessions');
  if (!view) return;
  state.timer = readTimer();
  if (!state.session) {
    const { data } = await supabase.auth.getSession();
    state.session = data.session || null;
  }
  if (!state.session) return gate(view);

  if (!state.timer) {
    const open = await findOpenRemote();
    if (open) {
      state.timer = {
        id: open.id,
        startedAt: new Date(open.started_at).getTime(),
        pausedMs: 0,
        pausedAt: null,
        limitMs: AUTO_STOP_MS,
        source: open.source,
      };
      writeTimer(state.timer);
    }
  }

  try {
    state.sessions = await loadSessions();
  } catch (e) {
    state.sessions = [];
  }
  render();
  if (state.timer && !state.timer.pausedAt) startTick();
}

window.addEventListener('gd:sessions-show', () => {
  void refresh();
});

// Keep the view in step when the account changes.
window.addEventListener('gd:auth', (event) => {
  state.session = event.detail && event.detail.session ? event.detail.session : null;
  if (!$('view-sessions').hidden) void refresh();
});
