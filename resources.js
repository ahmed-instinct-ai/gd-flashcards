// Resources: study material that is not a task. Languages first (German lessons
// Instinct has taught, English ready for material), searchable so they are easy
// to review later. Lessons live in Supabase per user, so they follow the account.

import { supabase } from './supabase.js';
import { tokenize, glossFor, normalize } from './german-words.js?v=2';
import { germanLessons } from './lessons.js';

const $ = (id) => document.getElementById(id);

const state = {
  session: null,
  lang: 'german',
  query: '',
  lessons: null,
  daily: null,
  dailyLoaded: false,
  prompts: null,
  promptQuery: '',
  loading: false,
  error: '',
};

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// Way back to the subjects home, since Resources is a view of its own.
function backLink() {
  const a = el('a', 'btn btn-ghost btn-small back-link', '\u2190 Subjects');
  a.href = '#study';
  return a;
}

// Visitors who are not signed in still get the German lessons, from the static
// copy in lessons.js. The journal and the prompt rewrites are per account, so
// those stay behind the sign-in note.
function renderSignedOut(view) {
  view.replaceChildren();
  view.appendChild(backLink());
  const head = el('div', 'view-head');
  head.appendChild(el('h2', 'view-title', 'German lessons'));
  head.appendChild(el('p', 'muted small', 'The ' + germanLessons.length + ' lessons Instinct taught you, with the phrases, what they mean, and the audio to listen again.'));
  view.appendChild(head);

  const search = el('input', 'input res-search');
  search.type = 'search';
  search.placeholder = 'Search German words or topics';
  search.value = state.query;
  const listHost = el('div', 'res-list');
  search.addEventListener('input', () => {
    state.query = search.value;
    renderList(listHost);
  });
  view.appendChild(search);
  view.appendChild(listHost);
  renderList(listHost);

  const note = el('div', 'note');
  const p = el('p');
  p.appendChild(document.createTextNode('Your German journal and your prompt rewrites are saved to your account. '));
  const b = el('button', 'btn btn-ghost btn-small', 'Sign in with Google');
  b.type = 'button';
  b.addEventListener('click', () => $('auth-btn').click());
  p.appendChild(b);
  note.appendChild(p);
  view.appendChild(note);
}

function gate(view) {
  const box = el('div', 'note');
  const p = el('p');
  p.appendChild(el('strong', '', 'Sign in with Google'));
  p.appendChild(document.createTextNode(' (top right) to see your resources. They are saved to your account.'));
  box.appendChild(p);
  view.replaceChildren(box);
}

function fmtDay(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

async function loadLessons() {
  state.loading = true;
  state.error = '';
  const { data, error } = await supabase
    .from('lessons')
    .select('id,language,lesson_number,lesson_date,topic,phrases,note')
    .order('lesson_date', { ascending: false })
    .order('lesson_number', { ascending: false });
  state.loading = false;
  if (error) {
    state.error = error.message;
    state.lessons = [];
    return;
  }
  state.lessons = data || [];
}

async function loadDaily() {
  const { data, error } = await supabase
    .from('german_daily')
    .select('day,title,sentences,phrases')
    .order('day', { ascending: false });
  state.dailyLoaded = true;
  state.daily = (!error && data) ? data : [];
}

async function loadPrompts() {
  const { data, error } = await supabase
    .from('english_prompts')
    .select('id,original,corrected,note,source,created_at')
    .order('created_at', { ascending: false });
  if (error) {
    state.error = error.message;
    state.prompts = [];
    return;
  }
  state.prompts = data || [];
}

function oneLine(text, max) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '\u2026' : s;
}

function matches(lesson, q) {
  if (!q) return true;
  const hay = [lesson.topic || '', lesson.note || '']
    .concat((lesson.phrases || []).map((p) => (p.de || '') + ' ' + (p.en || '')))
    .join(' ')
    .toLowerCase();
  return hay.includes(q.toLowerCase());
}

function render() {
  const view = $('view-resources');
  if (!view) return;
  if (!state.session) return renderSignedOut(view);

  for (const off of cleanups.splice(0)) off();
  view.replaceChildren();
  view.appendChild(backLink());

  const head = el('div', 'view-head');
  head.appendChild(el('h2', 'view-title', 'Resources'));
  head.appendChild(el('p', 'muted small', 'Material to review, separate from your tasks. Languages first: the German lessons Instinct has taught you, with the phrases and what they mean.'));
  view.appendChild(head);

  const bar = el('div', 'segmented task-filter');
  for (const [key, label] of [['german', 'German'], ['english', 'English']]) {
    const b = el('button', 'seg' + (state.lang === key ? ' active' : ''), label);
    b.type = 'button';
    b.addEventListener('click', () => {
      state.lang = key;
      render();
    });
    bar.appendChild(b);
  }
  view.appendChild(bar);

  if (state.lang === 'english') {
    view.appendChild(el('p', 'muted small', 'Prompt rewrites: what you typed, and the shorter professional version with the same result. Instinct adds a pair here when it rewrites one of your prompts on a coding task.'));

    const search = el('input', 'input res-search');
    search.type = 'search';
    search.placeholder = 'Search your prompts';
    search.value = state.promptQuery;
    const listHost = el('div', 'res-list');
    search.addEventListener('input', () => {
      state.promptQuery = search.value;
      renderPrompts(listHost);
    });
    view.appendChild(search);
    view.appendChild(listHost);
    renderPrompts(listHost);
    return;
  }

  const lessonsCard = bigCard('lessons', 'Daily lessons', (() => { const n = (state.lessons || []).filter((l) => l.language === 'german').length; return n + (n === 1 ? ' lesson' : ' lessons'); })());
  const search = el('input', 'input res-search');
  search.type = 'search';
  search.placeholder = 'Search German words or topics';
  search.value = state.query;
  const listHost = el('div', 'res-list');
  search.addEventListener('input', () => {
    state.query = search.value;
    renderList(listHost);
  });
  lessonsCard.body.appendChild(search);
  lessonsCard.body.appendChild(listHost);
  renderList(listHost);
  if (state.loading) listHost.replaceChildren(el('p', 'muted small', 'Loading lessons\u2026'));
  if (state.error) listHost.replaceChildren(el('p', 'muted small', 'Could not load lessons: ' + state.error));
  view.appendChild(lessonsCard.card);

  const days = state.daily || [];
  const journalCard = bigCard('journal', 'Journal', days.length ? days.length + (days.length === 1 ? ' day' : ' days') : 'no entries yet');
  journalCard.body.appendChild(el('p', 'muted small', 'A short summary of your day in simple German, written at the end of each day. Tap a word for its meaning, tap more words to join them, listen with the player.'));
  for (const entry of days) journalCard.body.appendChild(journalEntry(entry));
  if (!days.length) journalCard.body.appendChild(el('p', 'muted small', 'The first entry appears at the end of the day.'));
  view.appendChild(journalCard.card);
}

// Listeners added on document/window by journal entries, removed on each re-render.
const cleanups = [];

const BIG_KEY = 'gd-german-cards.v1';

function bigOpen() {
  try { return new Set(JSON.parse(localStorage.getItem(BIG_KEY) || '[]')); } catch (e) { return new Set(); }
}

function bigCard(key, title, meta) {
  const card = el('details', 'task-card res-card big-card');
  card.open = bigOpen().has(key);
  card.addEventListener('toggle', () => {
    const set = bigOpen();
    if (card.open) set.add(key); else set.delete(key);
    try { localStorage.setItem(BIG_KEY, JSON.stringify([...set])); } catch (e) { /* ignore */ }
  });
  const summary = el('summary', 'task-summary');
  const top = el('div', 'task-top');
  top.appendChild(el('span', 'task-title', title));
  summary.appendChild(top);
  summary.appendChild(el('span', 'muted small', meta));
  card.appendChild(summary);
  const body = el('div', 'task-body');
  card.appendChild(body);
  return { card, body };
}

function germanVoice() {
  if (!('speechSynthesis' in window)) return null;
  return (speechSynthesis.getVoices() || []).find((v) => (v.lang || '').toLowerCase().indexOf('de') === 0) || null;
}

function fmtTime(sec) {
  if (!isFinite(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const r = Math.floor(sec % 60);
  return m + ':' + (r < 10 ? '0' : '') + r;
}

// Player: back 10 s, play/pause, forward 10 s. The audio is fetched when the
// entry opens, so the Play tap itself is a plain user gesture (phones need that).
function audioPlayer(entry, note, staticUrl) {
  const wrap = el('div', 'player');
  const back = el('button', 'pbtn', '\u21BA 10');
  const play = el('button', 'pbtn pbtn-main', '\u25B6');
  const fwd = el('button', 'pbtn', '10 \u21BB');
  const time = el('span', 'muted small ptime', '');
  for (const b of [back, play, fwd]) b.type = 'button';
  back.setAttribute('aria-label', 'Back 10 seconds');
  fwd.setAttribute('aria-label', 'Forward 10 seconds');
  play.setAttribute('aria-label', 'Play');
  wrap.append(back, play, fwd, time);
  for (const b of [back, play, fwd]) b.disabled = true;
  time.textContent = 'Loading audio\u2026';

  let audio = null;
  let loaded = false;

  const setIcon = () => {
    const playing = audio && !audio.paused;
    play.textContent = playing ? '\u23F8' : '\u25B6';
    play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  };
  const setTime = () => {
    if (audio) time.textContent = fmtTime(audio.currentTime) + ' / ' + fmtTime(audio.duration);
  };

  async function load() {
    if (loaded) return;
    loaded = true;
    let src = staticUrl || null;
    if (!src) {
      const { data, error } = await supabase
        .from('german_daily')
        .select('audio_b64,audio_mime')
        .eq('day', entry.day)
        .limit(1);
      const row = !error && data && data.length ? data[0] : null;
      if (!row || !row.audio_b64) {
        time.textContent = 'No audio stored for this day yet.';
        const voice = germanVoice();
        if (voice) {
          play.disabled = false;
          play.title = 'Device voice';
          play.addEventListener('click', () => {
            if (speechSynthesis.speaking) {
              speechSynthesis.cancel();
              return;
            }
            const u = new SpeechSynthesisUtterance((entry.sentences || []).map((x) => x.de).join(' '));
            u.lang = 'de-DE';
            u.voice = voice;
            u.rate = 0.92;
            speechSynthesis.speak(u);
          });
          time.textContent = 'No audio stored yet. Play uses your device voice.';
        }
        return;
      }
      const bytes = Uint8Array.from(atob(row.audio_b64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: row.audio_mime || 'audio/wav' });
      src = URL.createObjectURL(blob);
    }
    audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.src = src;
    audio.addEventListener('loadedmetadata', setTime);
    audio.addEventListener('timeupdate', setTime);
    audio.addEventListener('play', setIcon);
    audio.addEventListener('pause', setIcon);
    audio.addEventListener('ended', () => { audio.currentTime = 0; setIcon(); setTime(); });
    audio.addEventListener('error', () => { time.textContent = 'This audio could not be played on this device.'; });
    for (const b of [back, play, fwd]) b.disabled = false;
    setTime();
    play.addEventListener('click', () => {
      if (audio.paused) {
        const p = audio.play();
        if (p && p.catch) p.catch(() => { time.textContent = 'Playback was blocked. Tap play again.'; });
      } else {
        audio.pause();
      }
    });
    back.addEventListener('click', () => { audio.currentTime = Math.max(0, audio.currentTime - 10); setTime(); });
    fwd.addEventListener('click', () => {
      const end = isFinite(audio.duration) ? audio.duration : audio.currentTime + 10;
      audio.currentTime = Math.min(end, audio.currentTime + 10);
      setTime();
    });
  }
  wrap.loadAudio = load;
  wrap.stop = () => { if (audio) audio.pause(); if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  return wrap;
}

function journalEntry(entry) {
  const card = el('details', 'task-card res-card');
  const summary = el('summary', 'task-summary');
  const top = el('div', 'task-top');
  top.appendChild(el('span', 'task-title', entry.title || 'Today in German'));
  summary.appendChild(top);
  summary.appendChild(el('span', 'muted small', fmtDay(entry.day)));
  card.appendChild(summary);

  const body = el('div', 'task-body');
  const box = el('section', 'daily');
  const note = el('p', 'daily-gloss muted small', '');
  const player = audioPlayer(entry, note);
  box.appendChild(player);

  const bar = el('div', 'daily-actions');
  const toggle = el('button', 'chip', 'Show English');
  toggle.type = 'button';
  const enBox = el('div', 'daily-en');
  enBox.hidden = true;
  toggle.addEventListener('click', () => {
    enBox.hidden = !enBox.hidden;
    toggle.textContent = enBox.hidden ? 'Show English' : 'Hide English';
  });
  bar.appendChild(toggle);
  box.appendChild(bar);

  const de = el('div', 'daily-de');
  const sentences = Array.isArray(entry.sentences) ? entry.sentences : [];
  const bubble = el('div', 'tipbubble');
  bubble.hidden = true;
  de.appendChild(bubble);

  const words = []; // {sIdx, el, tok}
  let sel = null; // {sIdx, from, to}

  const sentenceWords = (sIdx) => words.filter((w) => w.sIdx === sIdx);

  const translate = (sIdx, from, to) => {
    const ws = sentenceWords(sIdx).slice(from, to + 1);
    const s = sentences[sIdx] || {};
    const text = ws.map((w) => w.tok).join(' ');
    const norm = text.toLowerCase();
    const phr = (entry.phrases || []).find((p) => (p.de || '').toLowerCase().replace(/[^\p{L} ]/gu, '').trim() === norm.replace(/[^\p{L} ]/gu, '').trim());
    if (phr) return phr.en;
    if (ws.length === sentenceWords(sIdx).length && s.en) return s.en;
    const map = s.words || {};
    const parts = ws.map((w) => map[normalize(w.tok)] || glossFor(w.tok) || '');
    if (parts.every((p) => !p)) return ws.length === 1 ? 'no translation stored' : 'no translation stored for these words';
    return parts.map((p) => p || '?').join(' ');
  };

  const place = (first, last, text) => {
    bubble.textContent = text;
    bubble.hidden = false;
    const host = de.getBoundingClientRect();
    const a = first.getBoundingClientRect();
    const b = last.getBoundingClientRect();
    const left = Math.min(a.left, b.left);
    const right = a.top === b.top ? Math.max(a.right, b.right) : Math.max(a.right, b.right);
    const center = (left + right) / 2 - host.left;
    const bw = bubble.offsetWidth;
    const maxLeft = Math.max(0, de.clientWidth - bw);
    bubble.style.left = Math.min(maxLeft, Math.max(0, center - bw / 2)) + 'px';
    bubble.style.top = (Math.min(a.top, b.top) - host.top - bubble.offsetHeight - 6) + 'px';
    const caret = Math.min(bw - 10, Math.max(10, center - parseFloat(bubble.style.left)));
    bubble.style.setProperty('--caret', caret + 'px');
  };

  const paint = () => {
    for (const w of words) w.el.classList.remove('sel');
    if (!sel) { bubble.hidden = true; return; }
    const ws = sentenceWords(sel.sIdx);
    for (let i = sel.from; i <= sel.to; i++) ws[i].el.classList.add('sel');
    place(ws[sel.from].el, ws[sel.to].el, translate(sel.sIdx, sel.from, sel.to));
  };

  const hover = (w) => {
    if (sel) return;
    const ws = sentenceWords(w.sIdx);
    const i = ws.indexOf(w);
    place(w.el, w.el, translate(w.sIdx, i, i));
  };

  sentences.forEach((s, sIdx) => {
    const p = el('p', 'daily-sent');
    for (const tok of tokenize(s.de || '')) {
      if (/^[\p{L}\p{M}]/u.test(tok)) {
        const span = el('span', 'w', tok);
        const w = { sIdx, el: span, tok };
        words.push(w);
        span.tabIndex = 0;
        span.addEventListener('mouseenter', () => hover(w));
        span.addEventListener('mouseleave', () => { if (!sel) bubble.hidden = true; });
        span.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const ws = sentenceWords(sIdx);
          const i = ws.indexOf(w);
          if (sel && sel.sIdx === sIdx && i >= sel.from - 1 && i <= sel.to + 1 && !(i >= sel.from && i <= sel.to)) {
            sel = { sIdx, from: Math.min(sel.from, i), to: Math.max(sel.to, i) };
          } else if (sel && sel.sIdx === sIdx && sel.from === i && sel.to === i) {
            sel = null;
          } else if (sel && sel.sIdx === sIdx && i > sel.to) {
            sel = { sIdx, from: sel.from, to: i };
          } else if (sel && sel.sIdx === sIdx && i < sel.from) {
            sel = { sIdx, from: i, to: sel.to };
          } else {
            sel = { sIdx, from: i, to: i };
          }
          paint();
        });
        p.appendChild(span);
      } else {
        p.appendChild(document.createTextNode(tok));
      }
    }
    const en = el('button', 'chip chip-en', 'EN');
    en.type = 'button';
    const enLine = el('span', 'sent-en muted small', s.en || '');
    enLine.hidden = true;
    en.addEventListener('click', () => { enLine.hidden = !enLine.hidden; });
    p.appendChild(en);
    p.appendChild(enLine);
    de.appendChild(p);

    const line = el('div', 'daily-en');
    line.appendChild(el('span', '', s.en || ''));
    enBox.appendChild(line);
  });

  // Drag-select across words (mouse): turn the text selection into a word range.
  de.addEventListener('mouseup', () => {
    const sg = window.getSelection ? window.getSelection() : null;
    if (!sg || sg.isCollapsed || !sg.rangeCount) return;
    const r = sg.getRangeAt(0);
    const hit = words.filter((w) => r.intersectsNode(w.el));
    if (hit.length < 2) return;
    const sIdx = hit[0].sIdx;
    const same = hit.filter((w) => w.sIdx === sIdx);
    const ws = sentenceWords(sIdx);
    sel = { sIdx, from: ws.indexOf(same[0]), to: ws.indexOf(same[same.length - 1]) };
    sg.removeAllRanges();
    paint();
  });
  const onDocClick = (ev) => {
    if (sel && !de.contains(ev.target)) { sel = null; paint(); }
  };
  const onResize = () => { if (sel) paint(); };
  document.addEventListener('click', onDocClick);
  window.addEventListener('resize', onResize);
  cleanups.push(() => {
    document.removeEventListener('click', onDocClick);
    window.removeEventListener('resize', onResize);
    player.stop();
  });

  box.appendChild(de);
  box.appendChild(enBox);
  box.appendChild(note);
  body.appendChild(box);
  card.appendChild(body);
  card.addEventListener('toggle', () => {
    if (card.open) void player.loadAudio();
    else { player.stop(); sel = null; paint(); }
  });
  return card;
}

function renderList(host) {
  const source = state.lessons && state.lessons.length ? state.lessons : germanLessons;
  const all = source.filter((l) => l.language === 'german');
  const shown = all.filter((l) => matches(l, state.query));
  host.replaceChildren();

  if (!all.length && !state.loading) {
    host.appendChild(el('p', 'muted small', 'No lessons saved yet.'));
    return;
  }

  for (const lesson of shown) {
    const card = el('details', 'task-card res-card');
    const summary = el('summary', 'task-summary');
    const top = el('div', 'task-top');
    const title = 'Lesson ' + lesson.lesson_number + (lesson.topic ? ' · ' + lesson.topic : '');
    top.appendChild(el('span', 'task-title', title));
    summary.appendChild(top);
    summary.appendChild(el('span', 'muted small', fmtDay(lesson.lesson_date) + (lesson.note ? ' · ' + lesson.note : '')));
    card.appendChild(summary);

    const body = el('div', 'task-body');
    const phrases = Array.isArray(lesson.phrases) ? lesson.phrases : [];
    if (phrases.length) {
      const ul = el('ul', 'phrase-list');
      for (const p of phrases) {
        const li = el('li', 'phrase');
        li.appendChild(el('span', 'phrase-de', p.de || ''));
        if (p.en) li.appendChild(el('span', 'phrase-en', ' — ' + p.en));
        ul.appendChild(li);
      }
      body.appendChild(ul);
    } else {
      body.appendChild(el('p', 'muted small', 'No new phrases recorded for this lesson.'));
    }
    if (lesson.lesson_number >= 1 && lesson.lesson_number <= 8) {
      const player = audioPlayer(null, null, './audio/lesson-' + lesson.lesson_number + '.mp3');
      body.insertBefore(player, body.firstChild);
      card.addEventListener('toggle', () => {
        if (card.open) void player.loadAudio();
        else player.stop();
      });
    }
    card.appendChild(body);
    host.appendChild(card);
  }

  if (all.length && !shown.length) {
    host.appendChild(el('p', 'muted small', 'Nothing matches "' + state.query + '".'));
  }
}

function renderPrompts(host) {
  host.replaceChildren();
  const all = state.prompts || [];
  const q = state.promptQuery.trim().toLowerCase();
  const shown = q
    ? all.filter((p) => ((p.original || '') + ' ' + (p.corrected || '') + ' ' + (p.note || '')).toLowerCase().includes(q))
    : all;

  if (!all.length) {
    host.appendChild(el('p', 'muted small', 'No prompt rewrites saved yet. When Instinct rewrites a prompt of yours on a coding task, the original and the cleaner version land here.'));
    return;
  }

  for (const p of shown) host.appendChild(promptCard(p));

  if (!shown.length) {
    host.appendChild(el('p', 'muted small', 'Nothing matches "' + state.promptQuery + '".'));
  }
}

function promptCard(p) {
  const card = el('details', 'task-card res-card');
  const summary = el('summary', 'task-summary');
  const top = el('div', 'task-top');
  top.appendChild(el('span', 'task-title', oneLine(p.corrected, 88) || 'Prompt rewrite'));
  summary.appendChild(top);
  const meta = [fmtDay(p.created_at), p.source].filter(Boolean).join(' \u00b7 ');
  if (meta) summary.appendChild(el('span', 'muted small', meta));
  card.appendChild(summary);

  const body = el('div', 'task-body');
  body.appendChild(el('p', 'prompt-label', 'You wrote'));
  body.appendChild(el('p', 'prompt-text prompt-orig', p.original || ''));
  body.appendChild(el('p', 'prompt-label', 'Cleaner version'));
  body.appendChild(el('p', 'prompt-text prompt-fix', p.corrected || ''));
  if (p.note) body.appendChild(el('p', 'muted small', p.note));

  const row = el('div', 'prompt-actions');
  const copy = el('button', 'btn btn-secondary btn-small', 'Copy cleaner version');
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(p.corrected || '');
      copy.textContent = 'Copied';
      setTimeout(() => { copy.textContent = 'Copy cleaner version'; }, 1500);
    } catch (err) {
      copy.textContent = 'Copy failed - select the text instead';
    }
  });
  row.appendChild(copy);
  body.appendChild(row);

  card.appendChild(body);
  return card;
}

async function refresh() {
  const view = $('view-resources');
  if (!view) return;
  if (!state.session) {
    const { data } = await supabase.auth.getSession();
    state.session = data.session || null;
  }
  if (!state.session) return renderSignedOut(view);
  if (!state.lessons) await loadLessons();
  if (!state.dailyLoaded) await loadDaily();
  if (!state.prompts) await loadPrompts();
  render();
}

window.addEventListener('gd:resources-show', () => {
  void refresh();
});

// The view switch lives in tasks.js, which runs before this module loads, so the
// first "resources" show event can fire before the listener above exists. If the
// page opened straight on the Resources view, fill it now.
if (document.body.dataset.view === 'resources' && !$('view-resources').hidden) void refresh();

window.addEventListener('gd:auth', (event) => {
  state.session = event.detail && event.detail.session ? event.detail.session : null;
  state.lessons = null;
  state.daily = null;
  state.dailyLoaded = false;
  state.prompts = null;
  if (!$('view-resources').hidden) void refresh();
});
