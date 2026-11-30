// Word-level German to English glosses for the daily German summary.
// These are literal word glosses, not sentence translations. Anything not in
// this list is reported as unknown rather than guessed.

export const GLOSSARY = {
  aber: 'but', alle: 'all', auch: 'also', auf: 'on', aus: 'from', bei: 'at, with',
  bin: 'am', bis: 'until', breiter: 'wider', building: '', da: 'there, since',
  dann: 'then', das: 'the (neuter)', dass: 'that', dem: 'the (dative)', den: 'the (accusative)',
  der: 'the (masculine)', des: 'of the', die: 'the (feminine, plural)', dies: 'this',
  dir: 'you (dative)', du: 'you (informal)', durch: 'through', ein: 'a', eine: 'a (feminine)',
  einem: 'a (dative)', einen: 'a (accusative)', einer: 'a (feminine dative)', eines: 'a (genitive)',
  er: 'he', es: 'it', für: 'for', ganz: 'quite, whole', geben: 'to give', gegen: 'against',
  geht: 'goes', gemacht: 'done, made', genannt: 'named, called', geschafft: 'managed, got done',
  gibt: 'gives', gut: 'good', habe: 'have', haben: 'to have', hat: 'has', heute: 'today',
  hier: 'here', ich: 'I', ihm: 'him (dative)', ihn: 'him', ihnen: 'them', ihr: 'her, you (plural)',
  im: 'in the', in: 'in', ist: 'is', ja: 'yes', jede: 'each', jeden: 'each', jetzt: 'now',
  kann: 'can', kein: 'no, not a', kleine: 'small', können: 'can (plural)', lang: 'long',
  lange: 'long', mehr: 'more', mein: 'my', mit: 'with', muss: 'must', nach: 'after, to',
  nicht: 'not', nichts: 'nothing', noch: 'still, yet', nun: 'now', nur: 'only', oder: 'or',
  ohne: 'without', schon: 'already', sehr: 'very', sein: 'to be, his', sind: 'are', so: 'so',
  über: 'over, about', um: 'around, at', und: 'and', uns: 'us', unter: 'under', viel: 'much, a lot',
  vom: 'from the', von: 'from, of', vor: 'before', war: 'was', waren: 'were', warum: 'why',
  was: 'what', weil: 'because', weiter: 'further', wenn: 'when, if', wer: 'who', werden: 'to become',
  wie: 'how', wieder: 'again', wir: 'we', wird: 'becomes', wo: 'where', zu: 'to, too',
  zum: 'to the', zur: 'to the (feminine)', zwischen: 'between',
  aufgaben: 'tasks, exercises', basecamp: 'Basecamp (the site name)', bildschirm: 'screen',
  deutschstunden: 'German lessons', die: 'the', englisch: 'English', heute: 'today',
  ressourcen: 'resources', seite: 'page, site', stunden: 'hours, lessons', tag: 'day',
  webseite: 'website', zeit: 'time', arbeit: 'work', abend: 'evening', morgen: 'morning, tomorrow',
  deutsch: 'German', medizin: 'medicine', lernen: 'to learn', lesen: 'to read', hören: 'to hear',
  sprechen: 'to speak', schreiben: 'to write', üben: 'to practise', verstehen: 'to understand',
  wort: 'word', satz: 'sentence', wörter: 'words', sätze: 'sentences', sprache: 'language',
  danke: 'thank you', bitte: 'please, you are welcome', entschuldigung: 'sorry, excuse me',
  eins: 'one', zwei: 'two', drei: 'three', vier: 'four', fünf: 'five', sechs: 'six',
  sieben: 'seven', acht: 'eight', neun: 'nine', zehn: 'ten',
};

// Strip punctuation and case so "Aufgaben," finds "aufgaben".
export function normalize(word) {
  return String(word || '').toLowerCase().replace(/[^a-zäöüß]/g, '');
}

// Split a German sentence into word tokens and separators so the UI can wrap
// each word without losing spacing or punctuation.
export function tokenize(sentence) {
  return String(sentence || '').match(/[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)?|[^\p{L}\p{M}]+/gu) || [];
}

export function glossFor(word) {
  const key = normalize(word);
  if (!key) return '';
  return GLOSSARY[key] || '';
}
