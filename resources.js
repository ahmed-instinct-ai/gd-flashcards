// Resources: study material that is not a task. Languages first (German lessons
// Instinct has taught, English ready for material), searchable so they are easy
// to review later. Lessons live in Supabase per user, so they follow the account.

import { supabase } from './supabase.js';
import { tokenize, glossFor } from './german-words.js?v=1';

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
    .select('day,title,sentences,audio_b64,audio_mime')
    .order('day', { ascending: false })
    .limit(1);
  state.dailyLoaded = true;
  state.daily = (!error && data && data.length) ? data[0] : null;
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
  if (!state.session) return gate(view);

  view.replaceChildren();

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

  const dailyHost = el('div', 'daily-host');
  view.appendChild(dailyHost);
  renderDaily(dailyHost);

  const search = el('input', 'input res-search');
  search.type = 'search';
  search.placeholder = 'Search German words or topics';
  search.value = state.query;
  search.addEventListener('input', () => {
    state.query = search.value;
    renderList(listHost);
  });
  view.appendChild(search);

  const listHost = el('div', 'res-list');
  view.appendChild(listHost);
  renderList(listHost);
  if (state.loading) listHost.replaceChildren(el('p', 'muted small', 'Loading lessons…'));
  if (state.error) listHost.replaceChildren(el('p', 'muted small', 'Could not load lessons: ' + state.error));
}

let dailyAudio = null;

function speakFallback(text) {
  if (!('speechSynthesis' in window)) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE';
  u.rate = 0.92;
  const voice = (speechSynthesis.getVoices() || []).find((v) => (v.lang || '').toLowerCase().indexOf('de') === 0);
  if (voice) u.voice = voice;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
  return true;
}

function playGerman(text, note) {
  const entry = state.daily;
  if (entry && entry.audio_b64) {
    if (!dailyAudio) {
      const bytes = Uint8Array.from(atob(entry.audio_b64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: entry.audio_mime || 'audio/wav' });
      dailyAudio = new Audio(URL.createObjectURL(blob));
    }
    dailyAudio.currentTime = 0;
    dailyAudio.play();
    return;
  }
  if (!speakFallback(text)) note.textContent = 'This browser cannot play speech.';
}

function renderDaily(host) {
  host.replaceChildren();
  const entry = state.daily;
  if (!entry) return;

  const box = el('section', 'daily');
  const head = el('div', 'daily-head');
  head.appendChild(el('h3', 'daily-title', entry.title || 'Today in German'));
  head.appendChild(el('span', 'muted small', fmtDay(entry.day)));
  box.appendChild(head);

  const note = el('p', 'daily-gloss muted small', 'Tap or hover a word for its literal English.');
  const bar = el('div', 'daily-actions');

  const play = el('button', 'chip chip-play', entry.audio_b64 ? '\u25B6 Play German' : '\u25B6 Play (device voice)');
  play.type = 'button';
  play.addEventListener('click', () => playGerman((entry.sentences || []).map((s) => s.de).join(' '), note));
  bar.appendChild(play);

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
  for (const s of sentences) {
    const p = el('p', 'daily-sent');
    for (const tok of tokenize(s.de || '')) {
      if (/^[\p{L}\p{M}]/u.test(tok)) {
        const w = el('span', 'w', tok);
        const g = glossFor(tok);
        w.tabIndex = 0;
        const show = () => {
          note.textContent = g ? tok + ' = ' + g + ' (word gloss)' : tok + ': not in the word list';
        };
        w.addEventListener('mouseenter', show);
        w.addEventListener('focus', show);
        w.addEventListener('click', show);
        p.appendChild(w);
      } else {
        p.appendChild(document.createTextNode(tok));
      }
    }
    const en = el('button', 'chip chip-en', 'EN');
    en.type = 'button';
    const enLine = el('span', 'sent-en muted small', s.en || '');
    enLine.hidden = true;
    en.addEventListener('click', () => {
      enLine.hidden = !enLine.hidden;
    });
    p.appendChild(en);
    p.appendChild(enLine);
    de.appendChild(p);

    const line = el('div', 'daily-en');
    line.appendChild(el('span', '', s.en || ''));
    enBox.appendChild(line);
  }
  box.appendChild(de);
  box.appendChild(enBox);
  box.appendChild(note);

  const onSelect = () => {
    const sel = window.getSelection ? String(window.getSelection()).trim() : '';
    if (!sel) return;
    const norm = sel.toLowerCase().replace(/\s+/g, ' ');
    const exact = (entry.phrases || []).find((p) => (p.de || '').toLowerCase().replace(/\s+/g, ' ') === norm);
    if (exact) {
      note.textContent = exact.de + ' = ' + exact.en;
      return;
    }
    const sentence = sentences.find((s) => (s.de || '').toLowerCase().replace(/\s+/g, ' ').indexOf(norm) !== -1);
    if (sentence && norm.length > 3) {
      note.textContent = sentence.de + ' = ' + sentence.en;
      return;
    }
    note.textContent = 'No translation stored for that selection.';
  };
  de.addEventListener('mouseup', onSelect);
  de.addEventListener('touchend', onSelect);

  host.appendChild(box);
}

function renderList(host) {
  const all = (state.lessons || []).filter((l) => l.language === 'german');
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
  if (!state.session) return gate(view);
  if (!state.lessons) await loadLessons();
  if (!state.dailyLoaded) await loadDaily();
  if (!state.prompts) await loadPrompts();
  render();
}

window.addEventListener('gd:resources-show', () => {
  void refresh();
});

window.addEventListener('gd:auth', (event) => {
  state.session = event.detail && event.detail.session ? event.detail.session : null;
  state.lessons = null;
  state.daily = null;
  state.dailyLoaded = false;
  state.prompts = null;
  if (!$('view-resources').hidden) void refresh();
});
