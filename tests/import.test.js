// The IUB importer: edition dates, rule reading from real IUB headings, and lookup priority.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEditionLabel, closeRanges, editionFor } from '../src/import/editions.js';
import { readRule, cleanTitle } from '../src/import/rules.js';
import { parseCourseCode } from '../src/import/normalize.js';
import { apiUrl, iubPrograms } from '../src/import/programs.js';
import { importedMinor, importedDegree } from '../src/import/build.js';
import snapshots from '../src/data/iub/index.js';
import { schools } from '../src/catalog.js';
import { getDegree, getMinor } from '../src/resolve.js';
import { otherCurricula } from '../src/other-curricula.js';
import { linkedCurricula } from '../src/linked-curricula.js';
import { cscAutumn2021 } from '../src/csc-curriculum.js';
import { environmentMinors } from '../src/environment-curricula.js';
import { planProgress } from '../src/progress.js';

const rows = (...list) => list.map(([code, credits = 3]) => ({ code, name: code, credits }));
const program = (id) => schools.flatMap(({ programs }) => programs).find((entry) => entry.id === id);

test('edition labels give intake ranges', () => {
  const cases = [
    ['Curriculum 2 (From Spring 2023 to Summer 2025)', '2023-Spring', '2025-Summer'],
    ['Curriculum 3 (Till Autumn 2022)', null, '2022-Autumn'],
    ['Catalogue 3 - Admission from Autumn 2025 onward', '2025-Autumn', null],
    ['Catalogue 1 - Admission until Autumn 2022', null, '2022-Autumn'],
    ['Curriculum 01 (Since Spring 2024)', '2024-Spring', null],
    ['Curriculum 2 (From Spring 2023- Summer 2025)', '2023-Spring', '2025-Summer'],
    ['Curriculum 3 - From Autumn-2025', '2025-Autumn', null],
    ['Curriculum 3 [FROM Autumn 2025 to Onward]', '2025-Autumn', null],
    ['Curriculum 1 (From 2007 to Autumn 2022)', '2007-Spring', '2022-Autumn'],
    ['Curriculum 1', null, null],
    ['Current Curriculum', null, null],
  ];
  for (const [label, from, to] of cases) assert.deepEqual(parseEditionLabel(label), { from, to }, label);
});

test('an open-ended edition closes the term before the next one starts', () => {
  const editions = closeRanges([
    { label: 'C3', from: '2025-Autumn', to: null },
    { label: 'C2', from: '2023-Spring', to: null },
    { label: 'C1', from: null, to: '2022-Autumn' },
  ]);
  assert.equal(editions[1].to, '2025-Summer');
  assert.equal(editions[1].toInferred, true);
  assert.equal(editionFor(editions, '2025-Summer').label, 'C2');
  assert.equal(editionFor(editions, '2025-Autumn').label, 'C3');
  assert.equal(editionFor(editions, '2022-Autumn').label, 'C1');
});

test('clear IUB headings become required or choose groups', () => {
  assert.deepEqual(readRule('Communication Skills (CMNS) [ Must Take 9 Credit ]', rows(['ENG 101'], ['ENG 102'], ['ENG 105'])), { rule: 'all', credits: 9, confidence: 'clear' });
  assert.deepEqual(readRule('Group: B (Any two courses from the following) (6 credits)', rows(['A 1'], ['B 2'], ['C 3'], ['D 4'])), { rule: 'choose', credits: 6, confidence: 'clear' });
  assert.deepEqual(readRule('Humanities- Bangladesh Related (Credits:3) [Student may choose any 1 (one) course from the list]', rows(['BDS 109'], ['NCH 101'], ['BPH 101'], ['BLA 101'])), { rule: 'choose', credits: 3, confidence: 'clear' });
  assert.deepEqual(readRule('Communication Skills (9)', rows(['ENG 101'], ['ENG 102'], ['ENG 105'])), { rule: 'all', credits: 9, confidence: 'pattern' });
  assert.equal(readRule('Social Sciences (SS) Others [ Must Take 3 Credit ] ** Mandatory for BBA Students**', rows(['ANT 101'], ['SOC 101'])).rule, 'choose');
});

test('compulsory subsets become requiredFrom options', () => {
  const humanities = readRule('Humanities (HM) [ Must Take 6 Credit ] *Any one of the following courses is mandatory - BDS 109; NCH 101; BPH 101; BLA 101.', rows(['BDS 109'], ['NCH 101'], ['BPH 101'], ['BLA 101'], ['PHL 101'], ['GSG 101']));
  assert.equal(humanities.rule, 'choose');
  assert.equal(humanities.credits, 6);
  assert.deepEqual(humanities.options, { requiredFrom: ['BDS 109', 'NCH 101', 'BPH 101', 'BLA 101'], requiredFromCredits: 3 });
  const atLeast = readRule('Humanities (6 Credits) *MUST have to complete at least one of the following courses: BDS 109 , BLA 101, BPH 101, NCH 101', rows(['BDS 109'], ['BLA 101'], ['BPH 101'], ['NCH 101'], ['PHL 101']));
  assert.equal(atLeast.options.requiredFromCredits, 3);
  const named = readRule('Social Sciences [ 6 Credits ] ** ECN201 Mandatory for BBA Students', rows(['ECN 201'], ['ANT 101'], ['SOC 101']));
  assert.deepEqual(named.options, { requiredFrom: ['ECN 201'], requiredFromCredits: 3 });
  const both = readRule('Group: A - Compulsory [ 12 Credits ]: MIS 442 and MIS 341 Must take', rows(['ACN 201'], ['MGT 201'], ['SCM 340'], ['MIS 341'], ['MIS 441'], ['MIS 442']));
  assert.deepEqual(both.options.requiredFrom.sort(), ['MIS 341', 'MIS 442']);
  assert.equal(both.options.requiredFromCredits, 6);
  assert.equal(both.credits, 12);
});

test('credit ranges count the minimum and say so', () => {
  const result = readRule('Natural Sciences (NS) [ Must Take 6-7 Credit ]', rows(['CHE 101'], ['CHE 101L', 1], ['PHY 101'], ['BIO 100']));
  assert.equal(result.credits, 6);
  assert.equal(result.confidence, 'pattern');
  assert.match(result.rangeNote, /6–7/);
});

test('rules IUB does not state stay unclear and count nothing', () => {
  assert.equal(readRule('Computer Skills', rows(['CIS 101'], ['CIS 101L', 1])).rule, 'observed');
  assert.equal(readRule('Core Courses (69 credits)', rows(['A 1'], ['B 2'])).confidence, 'unclear');
  assert.equal(readRule('Group: A - Compulsory [ 21 Credits ]', rows(['A 1'], ['B 2'])).confidence, 'unclear');
  assert.equal(readRule('Group: A - Compulsory [ 12 Credits ]', rows(['A 1'], ['B 2'], ['C 3'], ['D 4'], ['E 5'], ['F 6'])).confidence, 'unclear');
  assert.equal(readRule('Core', [{ code: 'X 1', name: 'X', credits: null }]).confidence, 'unclear');
});

test('IUB course codes and headings are tidied', () => {
  assert.deepEqual(parseCourseCode('ENV 414 (ENV 415)'), { code: 'ENV 414', aliases: ['ENV 415'] });
  assert.deepEqual(parseCourseCode('ECN 490 (a)'), { code: 'ECN 490A', aliases: [] });
  assert.deepEqual(parseCourseCode('HRM440'), { code: 'HRM 440', aliases: [] });
  assert.equal(cleanTitle('Communication Skills (CMNS) [ Must Take 9 Credit ]'), 'Communication Skills (CMNS)');
  assert.equal(cleanTitle('Group: B (Any two courses from the following) (6 credits)'), 'Group B');
});

test('the importer only reads published data', () => {
  for (const { slug } of iubPrograms) assert.doesNotMatch(apiUrl(slug), /draft/i);
  assert.equal(Object.keys(snapshots).length, iubPrograms.length);
  for (const snapshot of Object.values(snapshots)) assert.match(snapshot.checked, /^\d{4}-\d{2}-\d{2}$/);
});

test('hand-checked records keep priority over imports', () => {
  // The degree also carries IUB's minor credits, so compare the course lists themselves.
  assert.equal(getDegree(program('csc'), '2021', 'Autumn').groups, cscAutumn2021.groups);
  assert.equal(getDegree(program('cse'), '2024', 'Spring').groups, otherCurricula.cse['Curriculum 01'].groups);
  assert.equal(getDegree(program('finance'), '2024', 'Spring').groups, linkedCurricula.finance[1].groups);
  // Undated on both sides: the hand-checked reference stays.
  assert.equal(getDegree(program('eee'), '2024', 'Spring').imported, undefined);
  const plan = { school: 'sets', semester: 'Autumn', year: '2021' };
  assert.equal(getMinor({ id: 'environmental-management', name: 'Environmental Management' }, program('csc'), plan), environmentMinors['environmental-management']);
});

test('imports fill the gaps the hand-checked data leaves', () => {
  const hrm = getDegree(program('hrm'), '2024', 'Spring');
  assert.equal(hrm.imported, true);
  assert.equal(hrm.scope, 'dated');
  assert.match(hrm.label, /Spring 2023 – Summer 2025/);
  assert.equal(getDegree(program('media'), '2020', 'Spring').scope, 'dated');
  assert.equal(getDegree(program('english-literature'), '2024', 'Spring').imported, true);
  const scmEarly = getDegree(program('supply-chain-management'), '2024', 'Spring');
  assert.equal(scmEarly.groups.length, 0);
  assert.match(scmEarly.note, /Autumn 2026/);
  assert.equal(getDegree(program('supply-chain-management'), '2026', 'Autumn').imported, true);
});

test('Media’s alternative specializations are not all counted', () => {
  const media = getDegree(program('media'), '2020', 'Spring');
  const specializations = media.groups.filter(({ title }) => /speciali[sz]ation/i.test(title));
  assert.ok(specializations.length >= 2);
  assert.ok(specializations.every(({ rule }) => rule === 'observed'));
  const section = planProgress(media, null, []).sections[0];
  assert.ok(section.totals.tracked.target <= 127);
});

test('business minors follow the admission-term edition and the student’s group', () => {
  const csc2021 = importedMinor('mis', { majorId: 'csc', schoolId: 'sets', term: '2021-Autumn' });
  assert.match(csc2021.note, /Computer Science/);
  assert.match(csc2021.note, /Till AUTUMN 2022/i);
  const csc2026 = importedMinor('mis', { majorId: 'csc', schoolId: 'sets', term: '2026-Spring' });
  const groupA = csc2026.groups.find(({ options }) => options?.requiredFrom);
  assert.deepEqual(groupA.options.requiredFrom.sort(), ['MIS 341', 'MIS 442']);
  const bba = importedMinor('accounting', { majorId: 'finance', schoolId: 'sbe', term: '2024-Spring' });
  const nonBba = importedMinor('accounting', { majorId: 'cse', schoolId: 'sets', term: '2024-Spring' });
  assert.match(bba.note, /for BBA students/);
  assert.match(nonBba.note, /outside the business school/);
  for (const minor of [csc2021, csc2026, bba, nonBba]) {
    assert.equal(minor.totalCredits, 15);
    assert.equal(planProgress(null, minor, []).sections[1].totals.tracked.target, 15);
  }
});

// ---- Clean-up of IUB's published rows (17 Dec 2026 audit) ----------------------

test('wildcard rows ("CMN 2** · One 200-Level Course") become pick-one groups from the same catalog', () => {
  const media = importedMinor('media', { majorId: 'csc', schoolId: 'sets', term: '2024-Autumn' });
  assert.equal(media.totalCredits, 15);
  assert.ok(!media.groups.some(({ courses }) => courses.some(({ code }) => /\*/.test(code))), 'no wildcard codes left');
  const levels = media.groups.filter(({ title }) => /^One \d00-level CMN course$/.test(title));
  assert.equal(levels.length, 3);
  for (const level of levels) {
    assert.equal(level.rule, 'choose');
    assert.equal(level.credits, 3);
    const digit = level.title.match(/(\d)00/)[1];
    assert.ok(level.courses.length > 0 && level.courses.every(({ code }) => code.startsWith(`CMN ${digit}`)), level.title);
  }
  const required = media.groups.find(({ rule }) => rule === 'all');
  assert.equal(required.credits, 6);
  assert.equal(required.credits + levels.reduce((sum, { credits }) => sum + credits, 0), 15);
});

test('"MATH 101/102 · MAT I" is read as MAT 101, with MAT 102 accepted', () => {
  const numeracy = importedDegree('biochemistry', '2024-Autumn').groups.find(({ title }) => /numeracy/i.test(title));
  const course = numeracy.courses.find(({ code }) => code === 'MAT 101');
  assert.deepEqual(course.aliases, ['MAT 102']);
  assert.match(numeracy.note, /MATH 101\/102/);
  assert.ok(!/\*/.test(numeracy.title), 'the heading remark moved out of the title');
});

test('one code with two titles gets a visible note (SCM 450)', () => {
  const scm = importedMinor('supply-chain-management', { majorId: 'csc', schoolId: 'sets', term: '2026-Autumn' });
  assert.deepEqual(scm.groups.map(({ title }) => title), ['Group A', 'Group B']);
  assert.match(scm.groups[1].note, /SCM 450 here as “Enterprise Resource Planning” but as “Total Quality Management”/);
});

test('foundation figures fill unstated headings only when they match the published foundation total', () => {
  const scm = importedDegree('supply-chain-management', '2026-Autumn');
  const byTitle = (pattern) => scm.groups.find(({ title }) => pattern.test(title));
  assert.equal(byTitle(/computer skills/i).rule, 'all');
  assert.equal(byTitle(/natural sciences/i).credits, 6);
  assert.deepEqual(byTitle(/humanities/i).options.requiredFrom, ['BDS 109', 'BLA 101', 'BPH 101', 'NCH 101']);
  // 9 + 4 + 6 + 6 + 6 + 6 + 3 = 40, inside IUB's "40-41".
  // A catalog whose sum would not match keeps its course list (Microbiology core: 78 listed vs 72).
  const core = importedDegree('microbiology', '2024-Autumn').groups.find(({ title }) => title === 'Core');
  assert.equal(core.rule, 'observed');
  assert.match(core.note, /72 credits/);
});

test('a core heading at most one credit under its rows counts the heading (ETE 69 of 69.5)', () => {
  const core = importedDegree('ete', '2024-Autumn').groups.find(({ title }) => /core/i.test(title));
  assert.equal(core.rule, 'choose');
  assert.equal(core.credits, 69);
  assert.equal(readRule('Core Courses (41 Credits)', [{ code: 'A 101', name: 'A', credits: 47 }]).rule, 'observed', 'a bigger gap stays unclear');
});

test('"3 Credits (Any 1 …)" with a 6-credit and a 3-credit option counts 3', () => {
  const rows = [{ code: 'GSG 498', name: 'Senior Project', credits: 6 }, { code: 'GSG 499', name: 'Internship', credits: 3 }];
  assert.deepEqual(readRule('Internship/Senior Project (Thesis): 3 Credits (Any 1 from the followings)', rows), { rule: 'choose', credits: 3, confidence: 'pattern' });
});

test('ENG 102 or ENG 104 by intake: ENG 101 and ENG 105 stay required', () => {
  const communication = importedDegree('english-literature', '2024-Autumn').groups.find(({ title }) => /communication/i.test(title));
  assert.deepEqual(communication.options, { requiredFrom: ['ENG 101', 'ENG 105'], requiredFromCredits: 6 });
});

test('titles: all-capitals course names and stray "(9)" are tidied', () => {
  assert.equal(cleanTitle('Communication Skills (9)'), 'Communication Skills');
  assert.equal(cleanTitle('Group A (12 credts)'), 'Group A');
  assert.equal(cleanTitle('Numeracy (6 credits) *For BCB students MAT 101 is mandatory'), 'Numeracy');
});
