// Study home: one card per 402 subject, with its midterm date, the topics taken
// so far and a link to each topic's infographic PDF. Static data, no database
// query and no login needed. To add a topic or a link, edit TOPICS below.
// A button is disabled when there is nothing real behind it.

import { decks } from './decks.js';
import { germanLessons } from './lessons.js';

const $ = (id) => document.getElementById(id);

// Subject list as in the Study Go semester picker. exam = midterm date from the
// "Midterm Exam Schedule, Integrated Clinical Medicine, Fall 2026-2027" sheet.
// A missing date means the sheet does not list that subject.
const SUBJECTS = [
  { id: 'SUR402-1', name: 'Surgery 1', exam: '2027-01-13' },
  { id: 'SUR402-2', name: 'Surgery 2', exam: null },
  { id: 'MED402-1', name: 'Medicine 1', exam: '2027-01-16' },
  { id: 'MED402-2', name: 'Medicine 2', exam: '2027-01-23' },
  { id: 'GYN-402', name: 'Gynaecology', exam: '2027-01-27' },
  { id: 'PED402', name: 'Paediatrics', exam: '2027-01-20' },
  { id: 'RAD402', name: 'Radiology', exam: null },
];

const drive = (id) => 'https://drive.google.com/file/d/' + id + '/view';

// subject: a SUBJECTS id, or null when the course module is not confirmed yet.
// pdf: Drive link of the infographic, or null when none exists yet.
const TOPICS = [
  { subject: 'GYN-402', title: 'Female genital tract anatomy and pelvic floor', date: '22 Nov', pdf: null },
  { subject: 'GYN-402', title: 'Bleeding in early pregnancy', date: '24 Nov', pdf: drive('1r5ZANHD5WVD6EULwlCsMY1Xmko0GcohG') },
  { subject: 'PED402', title: 'Development, hearing and vision', date: '22 Nov', pdf: null },
  { subject: 'PED402', title: 'Normal growth and growth curves', date: '24 Nov', pdf: null },
  { subject: 'PED402', title: 'Growth and development (Lissauer pp 203-213)', date: '29 Nov', pdf: drive('1wPDqO3vHLPNT7akW-wGDbV2uMl7GayQA') },
  { subject: null, group: 'Neurology', title: 'Intro and hemiplegia', date: '21 Nov', pdf: drive('1n4Gom5_bHLq5rWDxex-oYiIcz0-Xs0rc') },
  { subject: null, group: 'Endocrine', title: 'Acromegaly', date: '24 Nov', pdf: drive('1qF5YO__qVB2LLnjq8994inA62bVx0TMM') },
  { subject: null, group: 'Endocrine', title: 'Hyperprolactinemia', date: '', pdf: drive('1_Yl_lwgBh-GKo8267j98qHezCTsFbg13') },
  { subject: null, group: 'Neurosurgery', title: 'Head trauma', date: '24 Nov', pdf: null },
  { subject: null, group: 'Surgery', title: 'Thyroid and parathyroid', date: '21 and 28 Nov', pdf: null },
];

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// Whole days from today (local date) to the exam day.
function daysUntil(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const today = new Date();
  const a = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((Date.UTC(y, m - 1, d) - a) / 86400000);
}

function fmtExam(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

function pdfChip(url) {
  if (!url) {
    const b = el('span', 'chip chip-off', 'No infographic yet');
    b.setAttribute('aria-disabled', 'true');
    return b;
  }
  const a = el('a', 'chip chip-link', 'Infographic PDF');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

function topicRow(t, showGroup) {
  const row = el('li', 'topic-row');
  const label = el('div', 'topic-main');
  label.appendChild(el('span', 'topic-title', t.title));
  const meta = [showGroup ? t.group : '', t.date].filter(Boolean).join(' \u00b7 ');
  if (meta) label.appendChild(el('span', 'muted small', meta));
  row.appendChild(label);
  row.appendChild(pdfChip(t.pdf));
  return row;
}

// Opens the flashcards on the first deck of a group; disabled when the group has no deck yet.
function flashcardsButton(group, label) {
  const has = decks.some((d) => d.group === group);
  const b = el('button', has ? 'btn btn-primary btn-small' : 'btn btn-secondary btn-small', label || 'Flashcards');
  b.type = 'button';
  if (has) {
    b.addEventListener('click', () => window.dispatchEvent(new CustomEvent('gd:open-flashcards', { detail: { group } })));
  } else {
    b.disabled = true;
    b.title = 'No flashcard deck for this subject yet';
  }
  return b;
}

function subjectCard(s) {
  const topics = TOPICS.filter((t) => t.subject === s.id);
  const card = el('details', 'task-card subject-card');
  const sum = el('summary', 'task-summary subject-sum');
  const top = el('div', 'subject-top');
  top.appendChild(el('span', 'task-title', s.id));
  top.appendChild(el('span', 'muted small', s.name));
  sum.appendChild(top);

  const line = el('div', 'subject-meta');
  if (s.exam) {
    const n = daysUntil(s.exam);
    const when = n > 0 ? n + ' days left' : n === 0 ? 'today' : 'done';
    line.appendChild(el('span', 'exam-pill', 'Midterm ' + fmtExam(s.exam) + ' \u00b7 ' + when));
  } else {
    line.appendChild(el('span', 'exam-pill exam-none', 'Midterm date not on the schedule'));
  }
  line.appendChild(el('span', 'muted small', topics.length + (topics.length === 1 ? ' topic taken' : ' topics taken')));
  sum.appendChild(line);
  card.appendChild(sum);

  const body = el('div', 'task-body');
  const actions = el('div', 'subject-actions');
  actions.appendChild(flashcardsButton(s.id));
  body.appendChild(actions);

  if (topics.length) {
    const ul = el('ul', 'topic-list');
    for (const t of topics) ul.appendChild(topicRow(t, false));
    body.appendChild(ul);
  } else {
    body.appendChild(el('p', 'muted small', 'No topics recorded here yet.'));
  }
  card.appendChild(body);
  return card;
}

function unsortedCard() {
  const topics = TOPICS.filter((t) => t.subject === null);
  if (!topics.length) return null;
  const card = el('details', 'task-card subject-card');
  const sum = el('summary', 'task-summary subject-sum');
  const top = el('div', 'subject-top');
  top.appendChild(el('span', 'task-title', 'To sort into a module'));
  sum.appendChild(top);
  sum.appendChild(el('span', 'muted small', topics.length + ' topics taken, module not confirmed yet'));
  card.appendChild(sum);
  const body = el('div', 'task-body');
  const actions = el('div', 'subject-actions');
  for (const g of ['Neurology', 'Endocrine']) actions.appendChild(flashcardsButton(g, g + ' flashcards'));
  body.appendChild(actions);
  const ul = el('ul', 'topic-list');
  for (const t of topics) ul.appendChild(topicRow(t, true));
  body.appendChild(ul);
  card.appendChild(body);
  return card;
}

// The German lessons live in their own view (Resources). This card is the way in
// from the one-page subjects home, so nothing sits in a nav bar.
function germanCard() {
  const a = el('a', 'task-card german-card');
  a.href = '#resources';
  const top = el('div', 'subject-top');
  top.appendChild(el('span', 'task-title', 'German lessons'));
  top.appendChild(el('span', 'muted small', germanLessons.length + ' lessons \u00b7 phrases and audio'));
  a.appendChild(top);
  a.appendChild(el('p', 'muted small', 'Everything Instinct taught you so far, with what each phrase means and the audio to listen again.'));
  return a;
}

function render() {
  const view = $('view-study');
  if (!view) return;
  view.replaceChildren();
  const head = el('div', 'view-head');
  head.appendChild(el('h2', 'view-title', 'Study'));
  head.appendChild(el('p', 'muted small', 'Semester 402. Each subject shows its midterm date and the topics taken so far, with the infographic for each one.'));
  view.appendChild(head);
  view.appendChild(germanCard());

  const grid = el('div', 'subject-grid');
  for (const s of SUBJECTS) grid.appendChild(subjectCard(s));
  const rest = unsortedCard();
  if (rest) grid.appendChild(rest);
  view.appendChild(grid);
}

window.addEventListener('gd:study-show', render);
