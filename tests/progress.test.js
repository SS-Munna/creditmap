import test from 'node:test';
import assert from 'node:assert/strict';
import { planProgress, makeIdentify, toggleCheck, parseTotal, leftToDo } from '../src/progress.js';
import { cscAutumn2021 } from '../src/csc-curriculum.js';
import { environmentMinors } from '../src/environment-curricula.js';
import { getAdditionalMinorCurriculum } from '../src/additional-minor-curricula.js';
import { linkedCurricula } from '../src/linked-curricula.js';

const envManagement = environmentMinors['environmental-management'];
const group = (section, id) => section.groups.find((entry) => entry.id === id);
const course = (code, credits = 3) => ({ code, title: code, credits });

test('regression case: CSC Autumn 2021 + Environmental Management starts at 0 of 15', () => {
  const [, minor] = planProgress(cscAutumn2021, envManagement, []).sections;
  assert.equal(minor.totals.tracked.earned, 0);
  assert.deepEqual(minor.published, { min: 15, max: 15 });
  assert.deepEqual(minor.remaining, { min: 15, max: 15 });
  assert.equal(minor.status, 'reference');
});

test('one compulsory Environmental Management course moves the minor to 3 of 15', () => {
  const [, minor] = planProgress(cscAutumn2021, envManagement, ['ENV 212']).sections;
  assert.equal(minor.totals.tracked.earned, 3);
  assert.deepEqual(minor.remaining, { min: 12, max: 12 });
  assert.equal(group(minor, 'envm-required').earned, 3);
});

test('two 300-level electives cannot replace the 400-level elective', () => {
  const [, minor] = planProgress(cscAutumn2021, envManagement, ['ENV315', 'ENV340']).sections;
  assert.equal(group(minor, 'envm-elective-300').earned, 3);
  assert.equal(group(minor, 'envm-elective-400').earned, 0);
  assert.equal(minor.totals.tracked.earned, 3);
  const statuses = group(minor, 'envm-elective-300').courses.filter(({ marked }) => marked).map(({ status }) => status).sort();
  assert.deepEqual(statuses, ['counted', 'overflow']);
});

test('an alias pair earns its credits once', () => {
  const progress = planProgress(cscAutumn2021, envManagement, ['ENV206', 'ENV 207']);
  assert.equal(progress.completedCredits, 3);
  assert.equal(progress.completedCount, 1);
  const row = group(progress.sections[1], 'envm-required').courses.find(({ code }) => code === 'ENV 207');
  assert.equal(row.marked, true);
  assert.equal(progress.sections[1].totals.tracked.earned, 3);
});

test('a legacy alias check can be unchecked from the canonical row', () => {
  const identify = makeIdentify([cscAutumn2021, envManagement]);
  assert.deepEqual(toggleCheck(['ENV206'], 'ENV207', identify), []);
  assert.deepEqual(toggleCheck(['ENV 206', 'ENV207'], 'ENV207', identify), []);
  assert.deepEqual(toggleCheck([], 'ENV207', identify), ['ENV207']);
  assert.deepEqual(toggleCheck(['eng 101'], 'ENV207', identify), ['ENG101', 'ENV207']);
});

test('the CSC Autumn 2021 Humanities subset requires a Bangladesh-related course', () => {
  const twoOthers = planProgress(cscAutumn2021, null, ['AAT 101', 'CHI 101']).sections[0];
  assert.equal(group(twoOthers, 'csc-21-humanities').earned, 3);
  const withSubset = planProgress(cscAutumn2021, null, ['AAT 101', 'BDS 109']).sections[0];
  assert.equal(group(withSubset, 'csc-21-humanities').earned, 6);
});

test('CSC + MIS minor never reports the whole minor done from its 3-credit tracked subset', () => {
  const misCsc = getAdditionalMinorCurriculum('mis', 'csc', 'sets');
  const [, minor] = planProgress(cscAutumn2021, misCsc, ['MIS 305']).sections;
  assert.equal(minor.totals.tracked.target, 3);
  assert.equal(minor.totals.tracked.earned, 3);
  assert.equal(minor.unmapped, 12);
  assert.deepEqual(minor.remaining, { min: 12, max: 12 });
  assert.equal(minor.estimate, true);
});

test('a required course listed again in an elective pool counts toward the requirement', () => {
  const mis = linkedCurricula.mis.find(({ to }) => to === '2022-Autumn');
  const degree = planProgress(mis, null, ['ECN 201', 'ANT 101']).sections[0];
  assert.equal(group(degree, 'social-required').earned, 3);
  assert.equal(group(degree, 'social').earned, 3);
});

test('Bangladesh-related humanities are allocated to the specific group first', () => {
  const ib = linkedCurricula['international-business'][0];
  const one = planProgress(ib, null, ['BDS 109']).sections[0];
  assert.equal(group(one, 'humanities-bangladesh').earned, 3);
  assert.equal(group(one, 'humanities-other').earned, 0);
  const two = planProgress(ib, null, ['BDS 109', 'NCH 101']).sections[0];
  assert.equal(group(two, 'humanities-bangladesh').earned, 3);
  assert.equal(group(two, 'humanities-other').earned, 3);
  const elsewhere = group(two, 'humanities-other').courses.find(({ code }) => code === 'BDS 109');
  assert.equal(elsewhere.status, 'elsewhere');
});

test('adding a minor never removes credit from the degree', () => {
  const degree = { scope: 'dated', groups: [{ id: 'core', title: 'Core', rule: 'all', courses: [course('ABC 101')] }] };
  const minor = { scope: 'reference', groups: [{ id: 'minor-core', title: 'Minor core', rule: 'all', courses: [course('ABC 101'), course('XYZ 201')] }] };
  const alone = planProgress(degree, null, ['ABC101']).sections[0];
  const [withDegree, withMinor] = planProgress(degree, minor, ['ABC101']).sections;
  assert.equal(alone.totals.tracked.earned, 3);
  assert.equal(withDegree.totals.tracked.earned, 3);
  assert.equal(withMinor.totals.tracked.earned, 0);
  assert.equal(withMinor.pendingCredits, 3);
  assert.equal(group(withMinor, 'minor-core').courses[0].status, 'pending');
});

test('a degree course listed only for information stays available to the minor', () => {
  const degree = { scope: 'dated', groups: [{ id: 'info', title: 'Schedule', rule: 'observed', courses: [course('ABC 101')] }] };
  const minor = { scope: 'reference', groups: [{ id: 'm', title: 'Minor', rule: 'all', courses: [course('ABC 101')] }] };
  const [, minorSection] = planProgress(degree, minor, ['ABC101']).sections;
  assert.equal(minorSection.totals.tracked.earned, 3);
});

test('elective groups are capped at their credit target', () => {
  const record = { scope: 'dated', groups: [{ id: 'e', title: 'Electives', rule: 'choose', credits: 3, courses: [course('A 1'), course('B 2')] }] };
  const section = planProgress(record, null, ['A1', 'B2']).sections[0];
  assert.equal(group(section, 'e').earned, 3);
  assert.equal(section.totals.tracked.earned, 3);
});

test('a missing scope is treated as an undated reference, not verified progress', () => {
  const record = { groups: [{ id: 'g', title: 'G', rule: 'all', courses: [course('A 1')] }] };
  const section = planProgress(record, null, ['A1']).sections[0];
  assert.equal(section.totals.dated.earned, 0);
  assert.equal(section.totals.reference.earned, 3);
  assert.equal(section.status, 'reference');
});

test('only a fully dated, settled record is reported as verified', () => {
  const record = { scope: 'dated', totalCredits: 6, missing: [], groups: [{ id: 'g', title: 'G', rule: 'all', courses: [course('A 1'), course('B 2')] }] };
  const section = planProgress(record, null, ['A1']).sections[0];
  assert.equal(section.status, 'verified');
  assert.equal(section.estimate, false);
  assert.deepEqual(section.remaining, { min: 3, max: 3 });
  const withGap = planProgress({ ...record, missing: ['A checklist'] }, null, []).sections[0];
  assert.equal(withGap.status, 'partial');
});

test('what’s left lists required courses, choices and compulsory subsets', () => {
  const ib = linkedCurricula['international-business'][0];
  const section = planProgress(ib, null, ['ENG 101', 'ECN 201', 'GSG 101']).sections[0];
  const left = leftToDo(section);
  const communication = left.items.find(({ id }) => id === 'communication');
  assert.equal(communication.kind, 'required');
  assert.ok(!communication.courses.some(({ code }) => code === 'ENG 101'));
  assert.equal(communication.creditsLeft, communication.courses.reduce((sum, { credits }) => sum + credits, 0));
  // Humanities-other is finished by GSG 101, so it is not listed.
  assert.ok(!left.items.some(({ id }) => id === 'humanities-other'));
  const bangladesh = left.items.find(({ id }) => id === 'humanities-bangladesh');
  assert.equal(bangladesh.kind, 'choose');
  assert.equal(bangladesh.creditsLeft, 3);
  assert.equal(left.creditsLeft, left.items.reduce((sum, { creditsLeft }) => sum + creditsLeft, 0));
});

test('what’s left reports a compulsory subset still missing', () => {
  const section = planProgress(cscAutumn2021, null, ['AAT 101', 'CHI 101']).sections[0];
  const humanities = leftToDo(section).items.find(({ id }) => id === 'csc-21-humanities');
  assert.equal(humanities.creditsLeft, 3);
  assert.deepEqual(humanities.subset, { credits: 3, from: ['BDS 109', 'BLA 101', 'BPH 101', 'NCH 101'] });
});

test('a finished section has nothing left', () => {
  const record = { scope: 'dated', groups: [{ id: 'g', title: 'G', rule: 'all', courses: [course('A 1')] }] };
  assert.deepEqual(leftToDo(planProgress(record, null, ['A1']).sections[0]).items, []);
});

test('published totals parse numbers and ranges', () => {
  assert.deepEqual(parseTotal(134), { min: 134, max: 134 });
  assert.deepEqual(parseTotal('130–131'), { min: 130, max: 131 });
  assert.equal(parseTotal(undefined), null);
  assert.equal(parseTotal('n/a'), null);
});
