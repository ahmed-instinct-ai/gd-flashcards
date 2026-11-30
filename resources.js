// Resources: study material that is not a task. Languages first (German lessons
// Instinct has taught, English ready for material), searchable so they are easy
// to review later. Lessons live in Supabase per user, so they follow the account.

import { supabase } from './supabase.js';

const $ = (id) => document.getElementById(id);

const state = {
  session: null,
  lang: 'german',
  query: '',
  lessons: null,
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
    const box = el('div', 'note');
    box.appendChild(el('p', '', 'No English material here yet. When you start English lessons, they will be listed in the same shape as the German ones.'));
    view.appendChild(box);
    return;
  }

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

async function refresh() {
  const view = $('view-resources');
  if (!view) return;
  if (!state.session) {
    const { data } = await supabase.auth.getSession();
    state.session = data.session || null;
  }
  if (!state.session) return gate(view);
  if (!state.lessons) await loadLessons();
  render();
}

window.addEventListener('gd:resources-show', () => {
  void refresh();
});

window.addEventListener('gd:auth', (event) => {
  state.session = event.detail && event.detail.session ? event.detail.session : null;
  state.lessons = null;
  if (!$('view-resources').hidden) void refresh();
});
