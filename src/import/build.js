// Builds CreditMap curriculum records from the IUB snapshot in src/data/iub.
import snapshots, { checked } from '../data/iub/index.js';
import { iubPrograms } from './programs.js';
import { readRule, cleanTitle, statedCredits } from './rules.js';
import { editionFor, rangeLabel, termIndex } from './editions.js';

const byProgram = new Map(iubPrograms.map((entry) => [entry.programId, { ...entry, snapshot: snapshots[entry.slug] }]));
const minorSources = new Map(iubPrograms.flatMap((entry) => (entry.minors ?? []).map((minor) => [minor.id, { ...entry, ...minor, snapshot: snapshots[entry.slug] }])));
const cache = new Map();
const checkedLabel = new Date(`${checked}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const isMinorTable = (section, table) => /\bminor\b/i.test(section.title) || /\bminor\b/i.test(table.heading);
const isDated = (edition) => Boolean(edition.from || edition.to);
const quote = (text) => `“${text}”`;

const simplify = (text) => cleanTitle(text).toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();

// A table named exactly like a row in IUB's program-structure table takes that row's credits.
function structureCredits(structure, heading) {
  const name = simplify(heading);
  if (!name) return null;
  const row = structure.find(([label]) => simplify(label) === name);
  return row && /^\d+$/.test(row[1]) ? `${row[1]} credits` : null;
}

function buildGroup(section, table, sectionIndex, tableIndex, structure = []) {
  const seen = new Set();
  const courses = [];
  for (const [code, name, credits, aliases] of table.courses) {
    if (seen.has(code)) continue;
    seen.add(code);
    courses.push({
      code,
      title: name || code,
      credits: credits ?? 0,
      ...(aliases?.length ? { aliases } : {}),
      ...(credits === null ? { noCredit: true } : {}),
    });
  }
  const rows = table.courses.map(([code, name, credits]) => ({ code, name, credits }));
  const heading = table.heading || section.title;
  let result = readRule(heading, rows, section.title);
  let ruleFrom = heading;
  if (result.confidence === 'unclear' && table.heading && section.tables.length === 1) {
    const retry = readRule(section.title, rows);
    if (retry.confidence !== 'unclear') {
      result = { ...retry, confidence: 'pattern' };
      ruleFrom = section.title;
    }
  }
  const fromStructure = result.confidence === 'unclear' && structureCredits(structure, heading);
  if (fromStructure) {
    const retry = readRule(`${heading} (${fromStructure})`, rows);
    if (retry.confidence !== 'unclear') {
      result = { ...retry, confidence: 'pattern' };
      ruleFrom = `${heading}” and IUB’s program structure “${fromStructure}`;
    }
  }

  const sectionTitle = cleanTitle(section.title);
  let title = cleanTitle(table.heading) || sectionTitle || 'Courses';
  if (/^group\b/i.test(title) && sectionTitle) title = `${sectionTitle} · ${title}`;

  const notes = [];
  if (result.confidence === 'unclear') notes.push(`${result.reason} IUB’s heading: ${quote(ruleFrom)}.`);
  else if (result.confidence === 'pattern') notes.push(`Rule read from IUB’s wording: ${quote(ruleFrom)}.`);
  else if (heading.length - title.length > 40) notes.push(`IUB: ${quote(heading)}.`);
  if (result.rangeNote) notes.push(result.rangeNote);
  if (courses.some(({ noCredit }) => noCredit)) notes.push('IUB lists no credit value for some of these courses.');

  return {
    id: `s${sectionIndex}-t${tableIndex}`,
    title,
    rule: result.rule,
    ...(result.rule === 'observed' ? {} : { credits: result.credits }),
    ...(result.options ? { options: result.options } : {}),
    confidence: result.confidence,
    ...(notes.length ? { note: notes.join(' ') } : {}),
    courses,
  };
}

function editionLabel(edition) {
  const name = edition.label.replace(/\s*[([].*$/, '').replace(/\s+[-–]\s+.*$/, '').trim() || edition.label;
  return isDated(edition) ? `${name} · ${rangeLabel(edition.from, edition.to)}${edition.toInferred ? ' (end inferred)' : ''}` : `${name} · undated IUB catalog`;
}

function pickEdition(snapshot, term) {
  const dated = editionFor(snapshot.editions, term);
  if (dated) return dated;
  if (snapshot.editions.some(isDated)) return null;
  return snapshot.editions[0] ?? null;
}

function commonMissing(groups, subject) {
  const unclear = groups.filter(({ confidence }) => confidence === 'unclear').map(({ title }) => title);
  return [
    `CreditMap imported this ${subject} from IUB’s published program page on ${checkedLabel}. Confirm it against your degree audit in iRAS.`,
    ...(unclear.length ? [`Rules IUB’s page doesn’t state clearly, so these count no credits yet: ${unclear.join('; ')}.`] : []),
  ];
}

// The first intake IUB has published this program for, when every edition has a start.
export function importedStart(programId) {
  const editions = byProgram.get(programId)?.snapshot?.editions ?? [];
  if (!editions.length || editions.some(({ from }) => !from)) return null;
  return editions.map(({ from }) => from).sort((a, b) => termIndex(a) - termIndex(b))[0];
}

export function importedDegree(programId, term) {
  const entry = byProgram.get(programId);
  if (!entry?.snapshot) return null;
  const edition = pickEdition(entry.snapshot, term);
  if (!edition) return null;
  const cacheKey = `degree|${entry.slug}|${edition.label}`;
  if (!cache.has(cacheKey)) {
    const built = edition.sections.flatMap((section, sectionIndex) => section.tables
      .map((table, tableIndex) => (isMinorTable(section, table) ? null : buildGroup(section, table, sectionIndex, tableIndex, edition.structure)))
      .filter(Boolean));
    // Several "Specialization …" tables are alternatives: a student completes one.
    // CreditMap can't count a choice between groups yet, so they become course lists.
    const specializations = built.filter(({ title }) => /speciali[sz]ation/i.test(title));
    const groups = specializations.length < 2 ? built : built.map((group) => (!specializations.includes(group) ? group : {
      ...group,
      rule: 'observed',
      credits: undefined,
      options: undefined,
      confidence: 'unclear',
      note: `IUB lists ${specializations.length} specializations; you complete one. Tick its courses here, but CreditMap doesn’t count specialization credits yet.`,
    }));
    cache.set(cacheKey, {
      scope: isDated(edition) ? 'dated' : 'reference',
      imported: true,
      label: editionLabel(edition),
      ...(edition.total && statedCredits(`${edition.total} credits`) ? { publishedTotal: edition.total.replace(/\s*-\s*/, '–') } : {}),
      note: `Imported from IUB’s published ${entry.snapshot.name} page (${edition.label}) on ${checkedLabel}. Rules marked “Inferred” were read from IUB’s wording.`,
      sources: [{ label: `IUB ${entry.snapshot.name} · checked ${checkedLabel}`, url: entry.snapshot.page }],
      missing: [
        ...(isDated(edition) ? [] : [`A dated ${entry.snapshot.name} catalog or degree audit stating which requirements apply to your intake.`]),
        ...commonMissing(groups, 'checklist'),
      ],
      groups,
    });
  }
  return cache.get(cacheKey);
}

const audience = {
  csc: 'for B.Sc. Computer Science students',
  'non-business': 'for students outside the business school',
  bba: 'for BBA students',
  general: 'for all students',
};

function variantOf(title) {
  if (/computer science/i.test(title)) return 'csc';
  if (/non[\s-]*bba|non[\s-]*business|other than|b\.?\s*sc\.?\s*in economics/i.test(title)) return 'non-business';
  if (/\bbba\b/i.test(title)) return 'bba';
  return 'general';
}

// Picks the minor version IUB publishes for this student's group, for their admission term.
export function importedMinor(minorId, { majorId, schoolId, term }) {
  const source = minorSources.get(minorId);
  if (!source?.snapshot) return null;
  const edition = pickEdition(source.snapshot, term);
  if (!edition) return null;

  const blocks = new Map();
  edition.sections.forEach((section, sectionIndex) => {
    section.tables.forEach((table, tableIndex) => {
      if (!isMinorTable(section, table)) return;
      const inSection = source.match.test(section.title);
      if (!inSection && !source.match.test(table.heading)) return;
      const title = inSection ? section.title : table.heading;
      if (!blocks.has(title)) blocks.set(title, []);
      blocks.get(title).push({ section, table, sectionIndex, tableIndex });
    });
  });
  if (!blocks.size) return null;

  const business = schoolId === 'sbe' && majorId !== 'economics';
  const order = [...(majorId === 'csc' ? ['csc'] : []), ...(business ? ['bba', 'general'] : ['non-business', 'general'])];
  const tagged = [...blocks].map(([title, tables]) => ({ title, tables, variant: variantOf(title) }));
  const hasNonBusiness = tagged.some(({ variant }) => variant === 'non-business');
  for (const block of tagged) if (block.variant === 'general' && hasNonBusiness) block.variant = 'bba';
  const chosen = order.map((variant) => tagged.find((block) => block.variant === variant)).find(Boolean);
  const block = chosen ?? tagged[0];

  const cacheKey = `minor|${source.slug}|${edition.label}|${block.title}`;
  if (!cache.has(cacheKey)) {
    let groups = block.tables.map(({ section, table, sectionIndex, tableIndex }) => buildGroup(section, table, sectionIndex, tableIndex));
    // The minor total: the block heading without its "Group A = 12 Credit Hours" parts,
    // otherwise the Minor row of IUB's program structure.
    const minorRow = edition.structure.find(([label]) => /\bminor\b/i.test(label))?.[1];
    const total = statedCredits(block.title.replace(/group\s*[A-Z]\s*=\s*\d+\s*credit\s*hours?,?/gi, ''))?.min
      ?? (minorRow && /^\d+$/.test(minorRow) ? Number(minorRow) : undefined);
    // One group without a stated rule takes what is left of the total ("Group A" = 15 − Group B).
    const unclear = groups.filter(({ confidence }) => confidence === 'unclear');
    if (total && unclear.length === 1) {
      const known = groups.filter((group) => group !== unclear[0]).reduce((sum, { credits }) => sum + (credits ?? 0), 0);
      const remainder = total - known;
      const listed = unclear[0].courses.reduce((sum, { credits }) => sum + credits, 0);
      if (remainder > 0 && remainder <= listed && unclear[0].courses.every(({ noCredit }) => !noCredit)) {
        groups = groups.map((group) => (group !== unclear[0] ? group : {
          ...group,
          rule: remainder === listed ? 'all' : 'choose',
          credits: remainder,
          confidence: 'pattern',
          note: `IUB’s heading gives no rule; ${remainder} credits is what remains of the ${total}-credit minor after the other groups.`,
        }));
      }
    }
    cache.set(cacheKey, {
      scope: isDated(edition) ? 'dated' : 'reference',
      imported: true,
      ...(total ? { totalCredits: total } : {}),
      note: `IUB’s ${cleanTitle(block.title) || 'minor'} list ${audience[block.variant]}, from ${edition.label}, imported ${checkedLabel}. CreditMap assumes your minor follows the catalog for your admission term.`,
      sources: [{ label: `IUB ${source.snapshot.name} · minor list · checked ${checkedLabel}`, url: source.snapshot.page }],
      missing: [
        'Your advisor’s confirmation that this catalog edition’s minor list applies to you.',
        ...(chosen ? [] : ['IUB publishes this minor list for a different student group. Check your eligibility with the department.']),
        ...commonMissing(groups, 'minor list'),
      ],
      groups,
    });
  }
  return cache.get(cacheKey);
}
