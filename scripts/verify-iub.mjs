// Compares CreditMap's curriculum data with IUB's published program pages.
//
//   npm run verify:iub
//
// It reads the same JSON the public program pages load
// (https://iub.ac.bd/api/academics/undergraduate-programs/<slug>, published only,
// never ?draft=true), matches each record to its catalog edition, and lists
// course codes and credits that differ. It changes nothing; fix the data by hand.
import { schools } from '../src/catalog.js';
import { getDegree } from '../src/resolve.js';
import { environmentMinors } from '../src/environment-curricula.js';
import { getAdditionalMinorCurriculum } from '../src/additional-minor-curricula.js';

const base = 'https://iub.ac.bd/api/academics/undergraduate-programs/';
const key = (code) => String(code).replace(/\s/g, '').toUpperCase();
const text = (node) => (node == null ? '' : typeof node === 'string' ? node
  : Array.isArray(node) ? node.map(text).join(' ') : node.text ?? text(node.children ?? []));

// "ENV 414 (ENV 415)" -> ENV414 with alias ENV415; "ECN 490 (a)" -> ECN490A.
function parseCode(raw) {
  const value = String(raw).trim();
  const letter = value.match(/^(.*?)\s*\(([a-z])\)$/i);
  if (letter) return { code: key(letter[1] + letter[2]), aliases: [] };
  const alias = value.match(/^(.*?)\s*\((.+)\)$/);
  if (alias) return { code: key(alias[1]), aliases: [key(alias[2])] };
  return { code: key(value), aliases: [] };
}

const cache = new Map();
async function plans(slug) {
  if (!cache.has(slug)) {
    const response = await fetch(base + slug, { headers: { 'user-agent': 'CreditMap data check' } });
    if (!response.ok) throw new Error(`${slug}: HTTP ${response.status}`);
    const { program } = await response.json();
    cache.set(slug, (program.programPlan ?? []).map((plan) => ({
      catalogue: plan.syllabusCatalogue,
      sections: (plan.courseList ?? []).map((section) => ({
        title: text(section.title).trim(),
        courses: (section.table ?? []).flatMap((table) => (table.courses ?? []).filter((course) => course?.code).map((course) => ({
          ...parseCode(course.code), name: String(course.name).trim(), credits: Number(course.creditHour),
        }))),
      })),
    })));
  }
  return cache.get(slug);
}

async function livePlan(slug, pattern) {
  const list = await plans(slug);
  const plan = pattern ? list.find(({ catalogue }) => pattern.test(catalogue)) : list[0];
  if (!plan) throw new Error(`${slug}: no edition matching ${pattern}`);
  return plan;
}

const program = (id) => schools.flatMap(({ programs }) => programs).find((entry) => entry.id === id);
const degree = (id, year, semester) => getDegree(program(id), year, semester);
const notMinor = (title) => !/minor/i.test(title);
let differences = 0;

async function compare(label, record, slug, pattern, sectionFilter = notMinor) {
  const plan = await livePlan(slug, pattern);
  const live = new Map();
  for (const section of plan.sections.filter(({ title }) => sectionFilter(title))) {
    for (const course of section.courses) if (!live.has(course.code)) live.set(course.code, course);
  }
  const liveAliases = new Set([...live.values()].flatMap(({ aliases }) => aliases));
  const ours = new Map();
  for (const group of record.groups) {
    for (const course of group.courses) {
      if (!ours.has(key(course.code))) ours.set(key(course.code), { ...course, aliases: (course.aliases ?? []).map(key) });
    }
  }
  const ourAliases = new Set([...ours.values()].flatMap(({ aliases }) => aliases));
  const lines = [];
  for (const [code, course] of ours) {
    const match = live.get(code) ?? [...live.values()].find(({ aliases }) => aliases.includes(code));
    if (!match && !course.aliases.some((alias) => live.has(alias)) && !liveAliases.has(code)) lines.push(`  only here: ${course.code} ${course.title}`);
    else if (match && Number.isFinite(match.credits) && match.credits !== course.credits) lines.push(`  credits: ${course.code} here ${course.credits}, IUB ${match.credits}`);
  }
  for (const [code, course] of live) {
    if (!ours.has(code) && !ourAliases.has(code) && !course.aliases.some((alias) => ours.has(alias))) {
      lines.push(`  only at IUB: ${code} ${course.name}${Number.isFinite(course.credits) ? ` (${course.credits} cr)` : ' (no credit listed)'}`);
    }
  }
  differences += lines.length;
  console.log(`${lines.length ? '✗' : '✓'} ${label} ↔ ${slug} · ${plan.catalogue}`);
  for (const line of lines) console.log(line);
}

const editions = [['2026', 'Spring', 3], ['2024', 'Spring', 2], ['2020', 'Spring', 1]];
await compare('CSC (undated catalog)', degree('csc', '2024', 'Spring'), 'bsc-in-computer-science-csc');
await compare('CSE Curriculum 01', degree('cse', '2024', 'Spring'), 'bsc-in-computer-science-and-engineering-cse', /01/);
// This edition lists its specializations under "Minor or Specialization".
await compare('CSE Curriculum 2', degree('cse', '2022', 'Spring'), 'bsc-in-computer-science-and-engineering-cse', /Curriculum 2/, () => true);
for (const [year, semester, edition] of editions) {
  await compare(`Economics Catalogue ${edition}`, degree('economics', year, semester), 'bachelor-of-science-bsc-in-economics', new RegExp(`Catalogue ${edition}`));
  for (const [id, slug] of [['marketing', 'bba-in-marketing'], ['finance', 'bba-in-finance'], ['international-business', 'bba-in-international-business'], ['mis', 'bba-in-management-information-system-mis']]) {
    await compare(`${id} Curriculum ${edition}`, degree(id, year, semester), slug, new RegExp(`Curriculum ${edition}`));
  }
  // Accounting numbers its editions newest-first.
  await compare(`Accounting Curriculum ${4 - edition}`, degree('accounting', year, semester), 'bachelor-of-business-administration-bba-in-accounting', new RegExp(`Curriculum ${4 - edition}`));
}
await compare('General Management Curriculum 1', degree('management', '2024', 'Spring'), 'bachelor-of-business-administration-bba-in-general-management', /Curriculum 1/);
await compare('General Management Curriculum 2', degree('management', '2020', 'Spring'), 'bachelor-of-business-administration-bba-in-general-management', /Curriculum 2/);
for (const [id, slug] of [['cen', 'bsc-in-computer-engineering-cen'], ['eee', 'bachelor-of-science-bsc-in-electrical-and-electronic-engineering'], ['mathematics', 'bachelor-of-science-bsc-in-mathematics'], ['physics', 'bsc-in-physics'], ['pharmacy', 'bachelor-of-pharmacy-bpharm'], ['llb', 'llb-hons'], ['environmental-science', 'bsc-in-environmental-science-and-management'], ['english-teaching', 'ba-in-english-language-teaching']]) {
  await compare(id, degree(id, '2024', 'Spring'), slug);
}

const envSlug = 'bsc-in-environmental-science-and-management';
await compare('Minor: Environmental Management', environmentMinors['environmental-management'], envSlug, null, (title) => /Minor in Environmental Management/i.test(title));
await compare('Minor: Environmental Science', environmentMinors['environmental-science'], envSlug, null, (title) => /Minor in Environmental Science/i.test(title));
const minor = (id, major, school) => getAdditionalMinorCurriculum(id, major, school);
const misSlug = 'bba-in-management-information-system-mis';
await compare('Minor: MIS (CSC students)', minor('mis', 'csc', 'sets'), misSlug, /Curriculum 3/, (title) => /Minor.*Computer Science/i.test(title));
await compare('Minor: MIS (general)', minor('mis', 'cse', 'sets'), misSlug, /Curriculum 3/, (title) => /^MINOR in Management Information Systems \[/i.test(title));
const accountingSlug = 'bachelor-of-business-administration-bba-in-accounting';
await compare('Minor: Accounting (BBA)', minor('accounting', 'finance', 'sbe'), accountingSlug, /Curriculum 1/, (title) => /Minor.*For BBA/i.test(title));
await compare('Minor: Accounting (non-BBA)', minor('accounting', 'cse', 'sets'), accountingSlug, /Curriculum 1/, (title) => /Minor.*Non-BBA/i.test(title));
const economicsSlug = 'bachelor-of-science-bsc-in-economics';
await compare('Minor: Economics (BBA)', minor('economics', 'finance', 'sbe'), economicsSlug, /Catalogue 3/, (title) => /Minor.*\(BBA/i.test(title));
await compare('Minor: Economics (non-business)', minor('economics', 'cse', 'sets'), economicsSlug, /Catalogue 3/, (title) => /Minor.*Non-Business/i.test(title));
await compare('Minor: Marketing (BBA)', minor('marketing', 'finance', 'sbe'), 'bba-in-marketing', /Curriculum 3/, (title) => /^Minor in Marketing Total/i.test(title));
await compare('Minor: Marketing (other)', minor('marketing', 'cse', 'sets'), 'bba-in-marketing', /Curriculum 3/, (title) => /Minor in Marketing \(For/i.test(title));
const eltSlug = 'ba-in-english-language-teaching';
await compare('Minor: Literature', minor('english-literature', 'cse', 'sets'), eltSlug, null, (title) => /Minor in Literature/i.test(title));
await compare('Minor: Linguistics', minor('linguistics', 'cse', 'sets'), eltSlug, null, (title) => /Minor in Linguistics/i.test(title));
await compare('Minor: ELT', minor('english-teaching', 'cse', 'sets'), eltSlug, null, (title) => /Minor in ELT/i.test(title));

console.log(`\n${differences} difference${differences === 1 ? '' : 's'}. Check each against the page before editing; some are known source conflicts recorded in "missing".`);
