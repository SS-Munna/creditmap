// Reads intake ranges from IUB catalog edition labels, such as
// "Curriculum 2 (From Spring 2023 to Summer 2025)" or "Catalogue 1 - Admission until Autumn 2022".
const seasons = ['Spring', 'Summer', 'Autumn'];
const termPattern = /(spring|summer|autumn)[\s-]*(\d{4})/gi;

const termKey = (season, year) => `${year}-${season[0].toUpperCase()}${season.slice(1).toLowerCase()}`;

export function termIndex(term) {
  const [year, season] = term.split('-');
  return Number(year) * seasons.length + seasons.indexOf(season);
}

function fromIndex(index) {
  return `${Math.floor(index / seasons.length)}-${seasons[index % seasons.length]}`;
}

export function parseEditionLabel(label) {
  const text = String(label ?? '');
  const terms = [...text.matchAll(termPattern)].map((match) => termKey(match[1], match[2]));
  const yearOnly = text.match(/\bfrom\s+(\d{4})\b(?!\s*-?\s*(?:spring|summer|autumn))/i);
  const opensFrom = /\b(from|since)\b/i.test(text) || /onward/i.test(text);
  const closesAt = /\b(till|until)\b/i.test(text);

  if (yearOnly) return { from: `${yearOnly[1]}-Spring`, to: terms[0] ?? null };
  if (closesAt && !opensFrom && terms.length) return { from: null, to: terms[0] };
  if (opensFrom && terms.length) return { from: terms[0], to: terms[1] ?? null };
  return { from: null, to: null };
}

// Closes open-ended ranges using the neighbouring editions: an edition that starts in
// Spring 2023 with no end finishes the term before the next edition starts.
export function closeRanges(editions) {
  const starts = editions.filter(({ from }) => from).map(({ from }) => termIndex(from)).sort((a, b) => a - b);
  return editions.map((edition) => {
    if (!edition.from || edition.to) return edition;
    const next = starts.find((start) => start > termIndex(edition.from));
    return next === undefined ? edition : { ...edition, to: fromIndex(next - 1), toInferred: true };
  });
}

export function editionFor(editions, term) {
  const index = termIndex(term);
  return editions.find(({ from, to }) => (from || to)
    && (!from || index >= termIndex(from))
    && (!to || index <= termIndex(to)));
}

function termLabel(term) {
  const [year, season] = term.split('-');
  return `${season} ${year}`;
}

export function rangeLabel(from, to) {
  if (from && to) return from === to ? `${termLabel(from)} intake` : `${termLabel(from)} – ${termLabel(to)} intakes`;
  if (from) return `${termLabel(from)} intakes onward`;
  if (to) return `intakes through ${termLabel(to)}`;
  return '';
}
