// Coding lessons: the list of every lesson, and a reader for one lesson.
// The lessons themselves are data in coding-lessons.js; this file only draws
// them. Opening #lesson-1 shows that lesson, no hash shows the list.

import { lessons } from './coding-lessons.js?v=3';

const $ = (id) => document.getElementById(id);
const THEME_KEY = 'gd-theme.v1';

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// ---- Theme -------------------------------------------------------------------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const btn = $('theme-btn');
  if (btn) btn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

function initTheme() {
  let theme = 'light';
  try {
    theme = localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    theme = 'light';
  }
  applyTheme(theme);
  const btn = $('theme-btn');
  if (btn) {
    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // The page still switches; it just will not remember.
      }
    });
  }
}

// ---- Blocks ------------------------------------------------------------------
function codeBlock(block) {
  const fig = el('figure', 'lesson-code');
  if (block.file) fig.appendChild(el('figcaption', 'code-file', block.file));
  const pre = el('pre');
  const code = el('code', null, block.lines.join('\n'));
  pre.appendChild(code);
  fig.appendChild(pre);
  return fig;
}

function imageBlock(block) {
  const fig = el('figure', 'lesson-figure');
  const img = el('img');
  img.src = block.src;
  img.alt = block.alt || '';
  fig.appendChild(img);
  if (block.caption) fig.appendChild(el('figcaption', 'muted small', block.caption));
  return fig;
}

function videoBlock(src, title) {
  const wrap = el('div', 'lesson-video');
  const frame = el('iframe');
  frame.src = src;
  frame.title = 'Video: ' + title;
  frame.loading = 'lazy';
  frame.allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
  frame.setAttribute('allowfullscreen', '');
  frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  wrap.appendChild(frame);
  return wrap;
}

function videoLinkBlock(link) {
  const p = el('p', 'lesson-video-link muted small');
  const a = el('a', null, link.label);
  a.href = link.href;
  a.target = '_blank';
  a.rel = 'noopener';
  p.appendChild(a);
  return p;
}

function listBlock(block) {
  const dl = el('dl', 'lesson-list');
  for (const item of block.items) {
    dl.appendChild(el('dt', null, item.term));
    dl.appendChild(el('dd', 'muted', item.text));
  }
  return dl;
}

function checkBlock(block) {
  const box = el('div', 'note lesson-check');
  box.appendChild(el('p', 'eyebrow', 'Say these out loud'));
  const ul = el('ul');
  for (const item of block.items) ul.appendChild(el('li', null, item));
  box.appendChild(ul);
  return box;
}

function renderBlock(block) {
  switch (block.type) {
    case 'h':
      return el('h2', 'lesson-h', block.text);
    case 'p':
      return el('p', 'lesson-p', block.text);
    case 'code':
      return codeBlock(block);
    case 'img':
      return imageBlock(block);
    case 'list':
      return listBlock(block);
    case 'check':
      return checkBlock(block);
    case 'note': {
      const box = el('div', 'note');
      box.appendChild(el('p', null, block.text));
      return box;
    }
    default:
      return el('p', 'lesson-p', block.text || '');
  }
}

// ---- Views -------------------------------------------------------------------
function renderList() {
  const view = $('coding-list');
  const article = $('coding-lesson');
  view.hidden = false;
  article.hidden = true;

  view.replaceChildren();
  const head = el('div', 'view-head');
  head.appendChild(el('h1', 'view-title', 'Coding lessons'));
  head.appendChild(
    el(
      'p',
      'muted small',
      'Learning to read RxFlow line by line. One lesson a day, ' +
        lessons.length +
        ' written so far. The plan is 39 lessons, about six weeks at one a day.'
    )
  );
  view.appendChild(head);

  const list = el('div', 'lesson-list-cards');
  for (const lesson of lessons) {
    const card = el('a', 'lesson-card');
    card.href = '#' + lesson.id;
    const top = el('div', 'lesson-card-top');
    top.appendChild(el('span', 'lesson-day', 'Day ' + lesson.day));
    top.appendChild(el('span', 'muted small', lesson.date));
    card.appendChild(top);
    card.appendChild(el('h2', 'lesson-card-title', lesson.title));
    card.appendChild(el('p', 'muted small', lesson.tagline));
    list.appendChild(card);
  }
  view.appendChild(list);

  document.title = 'Coding lessons · Basecamp';
  window.scrollTo({ top: 0 });
}

function renderLesson(lesson) {
  const view = $('coding-list');
  const article = $('coding-lesson');
  view.hidden = true;
  article.hidden = false;

  article.replaceChildren();
  const back = el('a', 'btn btn-ghost btn-small', '← All lessons');
  back.href = '#';
  article.appendChild(back);

  const head = el('header', 'lesson-head');
  const meta = el('p', 'lesson-meta muted small');
  meta.textContent = 'Day ' + lesson.day + ' · ' + lesson.date;
  head.appendChild(meta);
  head.appendChild(el('h1', 'lesson-title', lesson.title));
  head.appendChild(el('p', 'lesson-tagline muted', lesson.tagline));
  article.appendChild(head);
  if (lesson.video) article.appendChild(videoBlock(lesson.video, lesson.title));
  if (lesson.videoLink) article.appendChild(videoLinkBlock(lesson.videoLink));

  for (const block of lesson.blocks) article.appendChild(renderBlock(block));

  const index = lessons.findIndex((l) => l.id === lesson.id);
  const next = lessons[index + 1];
  const foot = el('nav', 'lesson-foot');
  if (next) {
    const a = el('a', 'btn btn-secondary', 'Next: Day ' + next.day + ' · ' + next.title);
    a.href = '#' + next.id;
    foot.appendChild(a);
  } else {
    foot.appendChild(el('p', 'muted small', 'That is the latest lesson. The next one lands here tomorrow.'));
  }
  article.appendChild(foot);

  document.title = 'Day ' + lesson.day + ' · ' + lesson.title + ' · Basecamp';
  window.scrollTo({ top: 0 });
}

function render() {
  const id = (location.hash || '').replace(/^#/, '');
  const lesson = lessons.find((l) => l.id === id);
  if (lesson) renderLesson(lesson);
  else renderList();
}

initTheme();
window.addEventListener('hashchange', render);
render();
