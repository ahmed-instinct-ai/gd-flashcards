// All decks in one list. `group` ties a deck to a subject on the Study page (a SUBJECTS id,
// or a group name for topics whose module is not confirmed yet).
import { decks as growthDecks } from './data.js';
import { topicDecks } from './topic-decks.js';

const ORDER = ['SUR402-1', 'SUR402-2', 'GYN-402', 'PED402', 'Neurology', 'Endocrine'];

export const decks = [...growthDecks.map((d) => ({ ...d, group: 'PED402' })), ...topicDecks].sort(
  (a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group),
);
