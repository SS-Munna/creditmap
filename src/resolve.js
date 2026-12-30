// Finds the curriculum record that applies to a program, admission term and minor.
import { cscAutumn2021, cscPublished } from './csc-curriculum.js';
import { environmentMinors } from './environment-curricula.js';
import { otherCurricula } from './other-curricula.js';
import { getAdditionalMinorCurriculum } from './additional-minor-curricula.js';
import { getSupplementalCurriculum } from './supplemental-curricula.js';
import { getLinkedCurriculum } from './linked-curricula.js';
import { rangeLabel } from './import/editions.js';
import { degreeStructure, importedDegree, importedMinor, importedStart } from './import/build.js';

export { rangeLabel };

export const semesters = ['Spring', 'Summer', 'Autumn'];

export function termOrder(term) {
  const [year, semester] = term.split('-');
  return Number(year) * semesters.length + semesters.indexOf(semester);
}

export function getEdition(program, year, semester) {
  const term = termOrder(`${year}-${semester}`);
  return program.curricula.find(({ from, to }) => (
    (!from || term >= termOrder(from)) && (!to || term <= termOrder(to))
  ));
}

function handDegree(program, year, semester) {
  const record = otherCurricula[program.id]?.[getEdition(program, year, semester)?.name];
  if (record) return record;
  const termKey = `${year}-${semester}`;
  return getSupplementalCurriculum(program.id, termKey) ?? getLinkedCurriculum(program.id, termKey) ?? null;
}

// Hand-checked records keep priority. An imported record is used where none exists,
// or where it is dated to the intake and the hand-checked one is only an undated reference.
export function getDegree(program, year, semester) {
  const record = degreeRecord(program, year, semester);
  const structure = degreeStructure(program.id, `${year}-${semester}`);
  if (!structure || !record.groups.length) return record;
  // IUB's degree totals include the minor (CSC: 42 + 59 + 12 + 6 + 15 = 134).
  return {
    ...record,
    ...(record.totalCredits || record.publishedTotal || !structure.total ? {} : { publishedTotal: structure.total }),
    minorCredits: structure.minorCredits,
    minorOrSpecialization: structure.orSpecialization,
  };
}

function degreeRecord(program, year, semester) {
  if (program.id === 'csc') return year === '2021' && semester === 'Autumn' ? cscAutumn2021 : cscPublished;

  const hand = handDegree(program, year, semester);
  const imported = importedDegree(program.id, `${year}-${semester}`);
  if (hand && (hand.scope === 'dated' || imported?.scope !== 'dated')) return hand;
  if (imported) return imported;

  const edition = getEdition(program, year, semester);
  const start = importedStart(program.id);
  return {
    scope: 'reference',
    groups: [],
    note: start ? `IUB’s published catalog for this program starts with the ${rangeLabel(start, start)}.` : edition?.summary,
    sources: [{ label: edition ? 'IUB program catalog' : 'IUB program reference', url: edition?.source ?? program.source }],
    missing: [`The department’s approved ${program.shortName} degree checklist for ${semester} ${year}, including required courses, elective credit rules, and any major-specific foundation or project requirements.`],
  };
}

// A short line naming which catalog the checklist comes from.
export function describeDegree(program, year, semester, record) {
  if (record.label) return record.label;
  const edition = program.id === 'csc' ? null : getEdition(program, year, semester);
  if (edition && otherCurricula[program.id]?.[edition.name]) return `${edition.name} · ${rangeLabel(edition.from, edition.to)}`;
  if (record.title) return record.title;
  if (record.from || record.to) return `IUB catalog · ${rangeLabel(record.from, record.to)}`;
  if (record.groups?.length) return 'Undated IUB reference';
  return '';
}

// Business-school minors are published per catalog edition, so the imported
// edition-aware version is preferred over the single hand-checked copy.
const editionAwareMinors = new Set(['accounting', 'economics', 'finance', 'management', 'hrm', 'international-business', 'mis', 'marketing', 'supply-chain-management']);

export function getMinor(minor, program, plan) {
  if (!minor) return null;
  if (environmentMinors[minor.id]) return environmentMinors[minor.id];
  const context = { majorId: program.id, schoolId: plan.school, term: `${plan.year}-${plan.semester}` };
  const imported = minor.id ? importedMinor(minor.id, context) : null;
  if (imported && editionAwareMinors.has(minor.id)) return imported;
  return getAdditionalMinorCurriculum(minor.id, program.id, plan.school) ?? imported ?? {
    scope: 'reference',
    groups: [],
    note: minor.note,
    sources: minor.source ? [{ label: `${minor.name} · published reference`, url: minor.source }] : [],
    missing: [`The advisor-approved ${minor.name} minor checklist for ${plan.semester} ${plan.year}, with the compulsory courses, elective options, and any substitutions for ${program.shortName} students.`],
  };
}
