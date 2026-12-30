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

// Known slips in IUB's published rows, read the way IUB means them.
// "MATH 101/102 · MAT I" (SELS numeracy): Mathematics I, MAT 101 or MAT 102.
const rowFixes = {
  'MATH 101/102': { code: 'MAT 101', title: 'Mathematics I (MAT 101 or MAT 102)', aliases: ['MAT 102'], note: 'IUB writes this row as “MATH 101/102 · MAT I”; CreditMap reads it as MAT 101 or MAT 102.' },
};
// IUB sometimes writes a course title in capitals or with doubled spaces.
const small = new Set(['a', 'an', 'and', 'as', 'at', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);
function tidyTitle(text) {
  const title = String(text).replace(/\s+/g, ' ').trim();
  if (/[a-z]/.test(title) || !/[A-Z]{2}/.test(title)) return title;
  return title.toLowerCase().replace(/[a-z][a-z'’]*/g, (word, index) => {
    if (/^(?:i|ii|iii|iv|v|vi)$/.test(word)) return word.toUpperCase();
    return index > 0 && small.has(word) ? word : word[0].toUpperCase() + word.slice(1);
  });
}
const wildcard = /^([A-Z]{2,4})\s*(\d)\*\*$/;

const simplify = (text) => cleanTitle(text).toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();

// A table named exactly like a row in IUB's program-structure table takes that row's credits.
function structureCredits(structure, heading) {
  const name = simplify(heading);
  if (!name) return null;
  const row = structure.find(([label]) => simplify(label) === name);
  return row && /^\d+$/.test(row[1]) ? `${row[1]} credits` : null;
}

function buildGroup(section, table, sectionIndex, tableIndex, structure = [], { minor = false } = {}) {
  const seen = new Set();
  const courses = [];
  const fixNotes = [];
  for (const [rawCode, name, credits, rawAliases] of table.courses) {
    const fix = rowFixes[rawCode];
    const code = fix?.code ?? rawCode;
    if (seen.has(code)) continue;
    seen.add(code);
    if (fix) fixNotes.push(fix.note);
    const aliases = [...(rawAliases ?? []), ...(fix?.aliases ?? [])];
    courses.push({
      code,
      title: fix?.title ?? tidyTitle(name || code),
      credits: credits ?? 0,
      ...(aliases.length ? { aliases } : {}),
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

  // IUB: "Students admitted in Summer 2026 or earlier will enroll in ENG102 … Autumn 2026
  // or later will enroll in ENG104 instead of ENG102": the other courses stay required.
  if (/ENG\s?104\s+instead\s+of\s+ENG\s?102/i.test(heading) && result.rule === 'choose') {
    const fixed = courses.filter(({ code }) => !/^ENG\s?10[24]$/.test(code));
    result = { ...result, confidence: 'pattern', options: { requiredFrom: fixed.map(({ code }) => code), requiredFromCredits: fixed.reduce((sum, { credits }) => sum + credits, 0) } };
  }
  const sectionTitle = cleanTitle(section.title);
  let title = cleanTitle(table.heading) || sectionTitle || 'Courses';
  // "GROUP A … 12 credits" -> "Group A". Minors already say who the list is for.
  const groupName = title.match(/^group\s*([A-Z])\b/i);
  if (groupName) title = `Group ${groupName[1].toUpperCase()}`;
  if (groupName && sectionTitle && !minor) title = `${sectionTitle} · ${title}`;
  // A trailing "*remark" in IUB's heading becomes a note.
  const remark = heading.match(/\*+\s*([^*]+?)\s*\**\s*$/)?.[1];

  const notes = [];
  if (result.confidence === 'unclear') notes.push(`${result.reason} IUB’s heading: ${quote(ruleFrom)}.`);
  else if (result.confidence === 'pattern') notes.push(`Rule read from IUB’s wording: ${quote(ruleFrom)}.`);
  else if (heading.length - title.length > 40 && !remark) notes.push(`IUB: ${quote(heading)}.`);
  if (result.rangeNote) notes.push(result.rangeNote);
  if (courses.some(({ noCredit }) => noCredit)) notes.push('IUB lists no credit value for some of these courses.');
  if (remark) notes.push(`IUB: ${remark.replace(/[.\s]+$/, '')}.`);
  notes.push(...fixNotes);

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

// "CMN 2** · One 200-Level Course" rows: each becomes its own pick-one group listing
// every course at that level in the same IUB catalog edition.
function expandWildcards(groups, edition) {
  const catalog = new Map();
  for (const section of edition.sections) for (const table of section.tables) {
    for (const [code, name, credits] of table.courses) if (!wildcard.test(code) && Number.isFinite(credits) && !catalog.has(code)) catalog.set(code, { code, title: name || code, credits });
  }
  return groups.flatMap((group) => {
    const wild = group.courses.filter(({ code }) => wildcard.test(code));
    if (!wild.length) return [group];
    const fixed = group.courses.filter(({ code }) => !wildcard.test(code));
    const fixedCodes = new Set(fixed.map(({ code }) => code));
    const fixedCredits = fixed.reduce((sum, { credits }) => sum + credits, 0);
    const levels = wild.map(({ code, title, credits }) => {
      const [, department, level] = code.match(wildcard);
      const options = [...catalog.values()].filter((course) => new RegExp(`^${department}\\s*${level}\\d\\d`).test(course.code) && !fixedCodes.has(course.code));
      return {
        id: `${group.id}-${department}-${level}00`,
        title: `One ${level}00-level ${department} course`,
        rule: options.length ? 'choose' : 'observed',
        ...(options.length ? { credits } : {}),
        confidence: options.length ? 'pattern' : 'unclear',
        note: `IUB: “${title}”. Any ${department} ${level}00-level course counts; these are the ones in IUB’s catalog.`,
        courses: options,
      };
    });
    const required = { ...group, rule: 'all', credits: fixedCredits, courses: fixed, note: [group.note, 'The level-based choices follow below.'].filter(Boolean).join(' ') };
    return [...(fixed.length ? [required] : []), ...levels];
  });
}

// IUB sometimes gives one code two different titles; say so where it happens.
function noteCodeConflicts(groups) {
  const first = new Map();
  return groups.map((group) => {
    const notes = [];
    for (const { code, title } of group.courses) {
      const seen = first.get(code);
      if (!seen) first.set(code, { title, group: group.title });
      else if (seen.title.toLowerCase() !== title.toLowerCase()) notes.push(`IUB lists ${code} here as “${title}” but as “${seen.title}” in ${seen.group}; one of the two codes is likely a typo, so check with the department.`);
    }
    return notes.length ? { ...group, note: [group.note, ...notes].filter(Boolean).join(' ') } : group;
  });
}

// IUB's usual foundation figures. Applied to foundation lists whose heading gives no
// credits, and only when the result adds up to the catalog's own published foundation
// total, so a catalog that differs keeps its course lists.
const foundationDefaults = [
  [/^communication skills$/i, 'all', 9],
  [/^computer skills$/i, 'all', 4],
  [/^numeracy$/i, 'all', 6],
  [/^natural sciences?$/i, 'choose', 6],
  [/^social sciences?$/i, 'choose', 6],
  [/^humanities$/i, 'choose', 6],
];
const bangladeshRelated = ['BDS 109', 'BLA 101', 'BPH 101', 'NCH 101'];

function applyFoundationDefaults(groups, edition) {
  const total = statedCredits(`${edition.structure.find(([label]) => /foundation/i.test(label))?.[1] ?? ''} credits`);
  if (!total) return groups;
  const proposals = new Map();
  for (const group of groups) {
    if (group.confidence !== 'unclear') continue;
    const match = foundationDefaults.find(([pattern]) => pattern.test(simplify(group.title)));
    if (!match) continue;
    const [, rule, credits] = match;
    const listed = group.courses.reduce((sum, { credits: each }) => sum + each, 0);
    if (rule === 'all' ? listed !== credits : listed < credits) continue;
    proposals.set(group, { rule, credits });
  }
  if (!proposals.size) return groups;
  // Live-in-Field Experience is part of the foundation unless the structure lists it on its own line.
  const separateField = edition.structure.some(([label]) => /live-in-field/i.test(label));
  const foundation = groups.filter((group) => proposals.has(group) || foundationDefaults.some(([pattern]) => pattern.test(simplify(group.title))) || (!separateField && /live-in-field/i.test(group.title)));
  const sum = foundation.reduce((total2, group) => total2 + (proposals.get(group)?.credits ?? group.credits ?? 0), 0);
  if (sum < total.min || sum > total.max) return groups;
  return groups.map((group) => {
    const proposal = proposals.get(group);
    if (!proposal) return group;
    const pool = proposal.rule === 'choose' && /humanities/i.test(group.title) ? bangladeshRelated.filter((code) => group.courses.some((course) => course.code === code)) : [];
    return {
      ...group,
      rule: proposal.rule,
      credits: proposal.credits,
      confidence: 'pattern',
      ...(pool.length ? { options: { requiredFrom: pool, requiredFromCredits: 3 } } : {}),
      note: `IUB’s heading gives no credits. CreditMap uses IUB’s usual ${proposal.credits} credits${pool.length ? ' (one Bangladesh-related course and one other)' : ''}, which makes this catalog’s foundation add up to its published ${edition.structure.find(([label]) => /foundation/i.test(label))[1]} credits.`,
    };
  });
}

// Where a list's credits disagree with the same line in IUB's program structure, say so.
function noteStructureConflicts(groups, structure) {
  return groups.map((group) => {
    const row = structure.find(([label]) => label && simplify(label) === simplify(group.title));
    const credits = row && /^\d+$/.test(row[1]) ? Number(row[1]) : null;
    if (credits === null) return group;
    const listed = group.courses.reduce((sum, { credits: each }) => sum + each, 0);
    const counted = group.credits ?? listed;
    if (counted === credits) return group;
    return { ...group, note: [group.note, `IUB’s program structure gives ${credits} credits for “${row[0].trim()}”; this list ${group.credits ? `asks for ${group.credits}` : `totals ${listed}`}. Check with your department.`].filter(Boolean).join(' ') };
  });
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

// What IUB's program-structure table says about the whole degree: its total credits, and
// how many of them are for a minor. Null when IUB publishes no structure for the intake.
export function degreeStructure(programId, term) {
  const snapshot = byProgram.get(programId)?.snapshot;
  const structure = (snapshot && pickEdition(snapshot, term)?.structure) || [];
  if (!structure.length) return null;
  const minor = structure.find(([label, credits]) => /\bminor\b/i.test(label) && /^\d+$/.test(credits));
  const total = structure.find(([label, credits]) => /^total\b/i.test(label) && /^\d+(\s*-\s*\d+)?$/.test(credits));
  return {
    minorCredits: minor ? Number(minor[1]) : 0,
    orSpecialization: Boolean(minor) && /speciali[sz]ation/i.test(minor[0]),
    total: total ? total[1].replace(/\s*-\s*/, '–') : null,
  };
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
    const tidy = noteStructureConflicts(applyFoundationDefaults(noteCodeConflicts(expandWildcards(built, edition)), edition), edition.structure);
    // Several "Specialization …" tables are alternatives: a student completes one.
    // CreditMap can't count a choice between groups yet, so they become course lists.
    const specializations = tidy.filter(({ title }) => /speciali[sz]ation/i.test(title));
    const groups = specializations.length < 2 ? tidy : tidy.map((group) => (!specializations.includes(group) ? group : {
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
    let groups = noteCodeConflicts(expandWildcards(block.tables.map(({ section, table, sectionIndex, tableIndex }) => buildGroup(section, table, sectionIndex, tableIndex, [], { minor: true })), edition));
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
