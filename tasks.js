// Tasks + Status & sources views, and the footer view switch.
// Both views read and write Supabase per signed-in user (RLS), so the data
// survives on every device and works as Instinct's durable memory of the work.

import { supabase } from './supabase.js';

const $ = (id) => document.getElementById(id);

const state = {
  session: null,
  tasks: null,
  notes: null,
  savingNoteId: null,
  taskFilter: 'all',
  areaFilter: 'all',
  langFilter: 'all',
};

// ---- View switch -------------------------------------------------------------
const VIEWS = ['study', 'flashcards', 'tasks', 'status', 'sessions', 'resources'];
const VIEW_KEY = 'gd-view.v1';

// Which view to open: the one in the URL, else the last one this device used,
// else the Study home. Keeps a refresh on the page he was reading.
function viewFromUrl() {
  const fromHash = (location.hash || '').replace(/^#/, '');
  if (VIEWS.includes(fromHash)) return fromHash;
  let saved = null;
  try { saved = localStorage.getItem(VIEW_KEY); } catch { saved = null; }
  if (VIEWS.includes(saved)) return saved;
  return 'study';
}

function showView(name) {
  document.body.dataset.view = name;
  try { localStorage.setItem(VIEW_KEY, name); } catch { /* private mode */ }
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  for (const v of VIEWS) {
    $('view-' + v).hidden = v !== name;
    $('nav-' + v).classList.toggle('active', v === name);
  }
  if (name === 'study') window.dispatchEvent(new Event('gd:study-show'));
  if (name === 'tasks') void loadTasks();
  if (name === 'status') void loadNotes();
  if (name === 'sessions') window.dispatchEvent(new Event('gd:sessions-show'));
  if (name === 'resources') window.dispatchEvent(new Event('gd:resources-show'));
  window.scrollTo({ top: 0 });
}

// ---- Small helpers -----------------------------------------------------------
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function fmtTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function gateMessage(view) {
  const box = el('div', 'note');
  const p = el('p');
  p.appendChild(el('strong', '', 'Sign in with Google'));
  p.appendChild(document.createTextNode(' (top right) to see this page. It is saved to your account, so it stays in sync on every device.'));
  box.appendChild(p);
  view.replaceChildren(box);
}

// ---- Tasks -------------------------------------------------------------------
const STATUS_ORDER = ['in progress', 'waiting on Ahmed', 'scheduled', 'parked', 'done'];

async function loadTasks() {
  const view = $('view-tasks');
  if (!state.session) return gateMessage(view);
  if (state.tasks) renderTasks();
  else view.replaceChildren(el('p', 'muted small', 'Loading tasks…'));
  const { data, error } = await supabase
    .from('tasks')
    .select('id,slug,title,status,owner,category,subject_area,language,description,next_step,links,questions,updates,sort,updated_at')
    .eq('user_id', state.session.user.id)
    .order('sort', { ascending: true });
  if (error) {
    view.replaceChildren(el('p', 'muted small', 'Could not load tasks: ' + error.message));
    return;
  }
  state.tasks = data || [];
  renderTasks();
}

function filterRow(options, current, onPick, extraClass) {
  const bar = el('div', 'segmented task-filter' + (extraClass ? ' ' + extraClass : ''));
  for (const [key, label] of options) {
    const b = el('button', 'seg' + (current === key ? ' active' : ''), label);
    b.type = 'button';
    b.addEventListener('click', () => onPick(key));
    bar.appendChild(b);
  }
  return bar;
}

function renderTasks() {
  const view = $('view-tasks');
  view.replaceChildren();

  const head = el('div', 'view-head');
  head.appendChild(el('h2', 'view-title', 'Tasks'));
  head.appendChild(el('p', 'muted small',
    "Everything Instinct is carrying for you, in detail, so work can be picked up again even if its memory is wiped. Anything missing has a \"Questions for you\" line - answer it in chat and the task gets updated."));
  view.appendChild(head);

  view.appendChild(filterRow([['all', 'All'], ['study', 'Study'], ['work', 'Work']], state.taskFilter, (key) => {
    state.taskFilter = key;
    if (key !== 'study') {
      state.areaFilter = 'all';
      state.langFilter = 'all';
    }
    renderTasks();
  }));

  if (state.taskFilter === 'study') {
    view.appendChild(filterRow(
      [['all', 'All study'], ['school402', 'School 402'], ['languages', 'Languages'], ['coding', 'Coding']],
      state.areaFilter,
      (key) => {
        state.areaFilter = key;
        if (key !== 'languages') state.langFilter = 'all';
        renderTasks();
      },
      'task-subfilter',
    ));
  }

  if (state.taskFilter === 'study' && state.areaFilter === 'languages') {
    view.appendChild(filterRow(
      [['all', 'All languages'], ['english', 'English'], ['german', 'German']],
      state.langFilter,
      (key) => {
        state.langFilter = key;
        renderTasks();
      },
      'task-subfilter',
    ));
  }

  let visible = state.tasks;
  if (state.taskFilter !== 'all') visible = visible.filter((t) => (t.category || 'work') === state.taskFilter);
  if (state.areaFilter !== 'all') visible = visible.filter((t) => (t.subject_area || '') === state.areaFilter);
  if (state.langFilter !== 'all') visible = visible.filter((t) => (t.language || '') === state.langFilter);

  const board = el('div', 'board');
  const statuses = STATUS_ORDER.filter((s) => visible.some((t) => t.status === s));
  for (const t of visible) if (!statuses.includes(t.status)) statuses.push(t.status);

  for (const status of statuses) {
    const items = visible.filter((t) => t.status === status);
    const col = el('section', 'board-col');
    const colHead = el('div', 'board-col-head');
    colHead.appendChild(el('span', 'dot dot-' + status.replace(/[^a-z]/g, '-'), ''));
    colHead.appendChild(el('span', 'board-col-title', status));
    colHead.appendChild(el('span', 'board-col-count', String(items.length)));
    col.appendChild(colHead);
    const body = el('div', 'board-col-body');
    for (const t of items) body.appendChild(taskCard(t));
    col.appendChild(body);
    board.appendChild(col);
  }
  view.appendChild(board);
  if (!visible.length) view.appendChild(el('p', 'muted small', 'No tasks here yet.'));
}

function taskCard(t) {
  const card = el('details', 'task-card');

  const summary = el('summary', 'task-summary');
  const top = el('div', 'task-top');
  top.appendChild(el('span', 'task-title', t.title));
  const pill = el('span', 'pill pill-' + t.status.replace(/[^a-z]/g, '-'), t.status);
  top.appendChild(pill);
  summary.appendChild(top);
  summary.appendChild(el('span', 'muted small', `Owner: ${t.owner} · updated ${fmtTime(t.updated_at)}`));
  card.appendChild(summary);

  const body = el('div', 'task-body');
  if (t.description) body.appendChild(el('p', 'task-desc', t.description));

  if (t.next_step) {
    const ns = el('p', 'task-next');
    ns.appendChild(el('strong', '', 'Next step: '));
    ns.appendChild(document.createTextNode(t.next_step));
    body.appendChild(ns);
  }

  const links = Array.isArray(t.links) ? t.links : [];
  if (links.length) {
    const row = el('div', 'task-links');
    for (const l of links) {
      const a = el('a', 'task-link', l.label || l.url);
      a.href = l.url;
      a.target = '_blank';
      a.rel = 'noopener';
      row.appendChild(a);
    }
    body.appendChild(row);
  }

  if (t.questions) {
    const q = el('div', 'task-questions');
    q.appendChild(el('strong', '', 'Questions for you: '));
    q.appendChild(el('span', '', t.questions));
    body.appendChild(q);
  }

  const updates = Array.isArray(t.updates) ? t.updates : [];
  if (updates.length) {
    const det = el('details', 'task-updates');
    det.appendChild(el('summary', 'muted small', `Updates (${updates.length})`));
    const ul = el('ul', 'update-list');
    for (const u of updates) {
      ul.appendChild(el('li', '', (u.at ? u.at + ' — ' : '') + u.text));
    }
    det.appendChild(ul);
    body.appendChild(det);
  }

  card.appendChild(body);
  return card;
}

// ---- Status & sources ----------------------------------------------------------
async function loadNotes() {
  const view = $('view-status');
  if (!state.session) return gateMessage(view);
  if (state.notes) renderNotes();
  else view.replaceChildren(el('p', 'muted small', 'Loading…'));
  const { data, error } = await supabase
    .from('status_notes')
    .select('id,section,title,body,sort,updated_at')
    .eq('user_id', state.session.user.id)
    .order('sort', { ascending: true });
  if (error) {
    view.replaceChildren(el('p', 'muted small', 'Could not load: ' + error.message));
    return;
  }
  state.notes = data || [];
  renderNotes();
}

const STATUS_CARDS = [
  ['now', 'Right now'],
  ['rules', 'Rules'],
  ['projects', 'Projects'],
  ['content', 'Study Go content'],
  ['decisions', 'Decisions'],
  ['questions', 'Open questions'],
  ['links', 'Accounts & links'],
  ['log', 'Log'],
  ['daily', 'Daily log'],
];

// Older notes were saved with these section names. Map them into the cards
// instead of rewriting the rows.
const SECTION_TO_CARD = {
  sites: 'links',
  Site: 'projects',
  'study-go': 'projects',
  sources: 'links',
  rules: 'rules',
  status: 'now',
};

const OPEN_KEY = 'gd-status-open.v1';

function cardOf(note) {
  return SECTION_TO_CARD[note.section] || note.section || 'now';
}

function openCards() {
  try {
    return new Set(JSON.parse(localStorage.getItem(OPEN_KEY) || '[]'));
  } catch (err) {
    return new Set();
  }
}

function saveOpenCards(set) {
  try {
    localStorage.setItem(OPEN_KEY, JSON.stringify([...set]));
  } catch (err) {
    /* private mode: cards just start closed next time */
  }
}

function preview(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  return s.length > 96 ? s.slice(0, 95).trimEnd() + '\u2026' : s;
}

function renderNotes() {
  const view = $('view-status');
  view.replaceChildren();

  const head = el('div', 'view-head');
  head.appendChild(el('h2', 'view-title', 'Status & sources'));
  head.appendChild(el('p', 'muted small',
    'Your long-term memory: where every workstream stands, the rules the work follows, and what is waiting on you. Each card opens on a click. Edit anything that is wrong and hit Save.'));
  view.appendChild(head);

  const groups = new Map();
  for (const n of state.notes) {
    const key = cardOf(n);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(n);
  }
  for (const list of groups.values()) list.sort((a, b) => (a.sort || 0) - (b.sort || 0));

  const open = openCards();
  for (const [key, label] of STATUS_CARDS) {
    view.appendChild(statusCard(key, label, groups.get(key) || [], open));
    groups.delete(key);
  }
  for (const [key, list] of groups) view.appendChild(statusCard(key, key, list, open));

  const add = el('button', 'btn btn-secondary btn-wide', 'Add a note');
  add.type = 'button';
  add.addEventListener('click', () => void addNote('now'));
  view.appendChild(add);
}

function statusCard(key, label, notes, open) {
  const card = el('details', 'task-card status-card');
  card.dataset.card = key;
  if (open.has(key)) card.open = true;

  const summary = el('summary', 'task-summary');
  const top = el('div', 'task-top');
  top.appendChild(el('span', 'task-title', label));
  if (notes.length > 1) top.appendChild(el('span', 'status-count', notes.length + ' notes'));
  summary.appendChild(top);
  summary.appendChild(el('span', 'muted small', notes.length ? preview(notes[0].body) : 'Nothing here yet.'));
  card.appendChild(summary);

  card.addEventListener('toggle', () => {
    const set = openCards();
    if (card.open) set.add(key);
    else set.delete(key);
    saveOpenCards(set);
  });

  const body = el('div', 'status-card-body');
  for (const n of notes) body.appendChild(noteCard(n, label));
  if (!notes.length) body.appendChild(el('p', 'muted small', 'Nothing here yet.'));
  const add = el('button', 'btn btn-ghost btn-small', 'Add a note in this card');
  add.type = 'button';
  add.addEventListener('click', () => void addNote(key));
  body.appendChild(add);
  card.appendChild(body);
  return card;
}

function noteCard(n, cardLabel) {
  const card = el('div', 'note-card');
  card.dataset.id = n.id;

  let title = null;
  if (!cardLabel || n.title !== cardLabel) {
    const top = el('div', 'note-top');
    title = el('input', 'note-title-input');
    title.value = n.title;
    top.appendChild(title);
    card.appendChild(top);
  }
  card.appendChild(el('span', 'muted small', `${cardLabel || n.section} · updated ${fmtTime(n.updated_at)}`));

  const body = el('textarea', 'note-body-input');
  body.value = n.body;
  body.rows = Math.min(14, Math.max(4, n.body.split('\n').length + 1));
  card.appendChild(body);

  const row = el('div', 'note-actions');
  const save = el('button', 'btn btn-primary btn-small', 'Save');
  save.type = 'button';
  const del = el('button', 'btn btn-ghost btn-small', 'Delete');
  del.type = 'button';
  const status = el('span', 'status');
  row.appendChild(save);
  row.appendChild(del);
  row.appendChild(status);
  card.appendChild(row);

  save.addEventListener('click', async () => {
    save.disabled = true;
    status.textContent = 'Saving…';
    status.classList.remove('error');
    const { error } = await supabase
      .from('status_notes')
      .update({ title: title ? title.value : n.title, body: body.value, updated_at: new Date().toISOString() })
      .eq('id', n.id)
      .eq('user_id', state.session.user.id);
    save.disabled = false;
    if (error) {
      status.textContent = 'Not saved';
      status.classList.add('error');
    } else {
      status.textContent = 'Saved';
      if (title) n.title = title.value;
      n.body = body.value;
    }
  });

  del.addEventListener('click', async () => {
    if (!window.confirm(`Delete "${n.title}"?`)) return;
    const { error } = await supabase
      .from('status_notes')
      .delete()
      .eq('id', n.id)
      .eq('user_id', state.session.user.id);
    if (!error) {
      state.notes = state.notes.filter((x) => x.id !== n.id);
      renderNotes();
    }
  });

  return card;
}

async function addNote(section) {
  const card = section || 'now';
  const inCard = state.notes.filter((n) => cardOf(n) === card);
  const row = {
    user_id: state.session.user.id,
    section: card,
    title: 'New note',
    body: '',
    sort: inCard.reduce((m, x) => Math.max(m, x.sort || 0), 0) + 10,
  };
  const { data, error } = await supabase.from('status_notes').insert(row).select().single();
  if (!error && data) {
    state.notes.push(data);
    renderNotes();
  }
}

// ---- Wire up -------------------------------------------------------------------
$('nav-study').addEventListener('click', () => showView('study'));
$('nav-flashcards').addEventListener('click', () => showView('flashcards'));
$('nav-tasks').addEventListener('click', () => showView('tasks'));
$('nav-status').addEventListener('click', () => showView('status'));
$('nav-sessions').addEventListener('click', () => showView('sessions'));
$('nav-resources').addEventListener('click', () => showView('resources'));

window.addEventListener('hashchange', () => {
  const name = (location.hash || '').replace(/^#/, '');
  if (VIEWS.includes(name) && document.body.dataset.view !== name) showView(name);
});

showView(viewFromUrl());

async function bootTasksAuth() {
  const { data } = await supabase.auth.getSession();
  state.session = data.session || null;
  // The first view renders before the saved session is read, so it showed the
  // sign-in gate on refresh. Load whichever view is already open now.
  if (state.session) {
    if (!$('view-tasks').hidden) void loadTasks();
    if (!$('view-status').hidden) void loadNotes();
  }
  supabase.auth.onAuthStateChange((_event, session) => {
    const was = Boolean(state.session);
    state.session = session || null;
    if (was !== Boolean(state.session)) {
      state.tasks = null;
      state.notes = null;
      if (!$('view-tasks').hidden) void loadTasks();
      if (!$('view-status').hidden) void loadNotes();
    }
  });
}

void bootTasksAuth();
