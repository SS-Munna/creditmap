import test from 'node:test';
import assert from 'node:assert/strict';
import { planProgress, makeIdentify, toggleCheck, parseTotal, leftToDo } from '../src/progress.js';
import { cscAutumn2021 } from '../src/csc-curriculum.js';
import { environmentMinors } from '../src/environment-curricula.js';
import { getAdditionalMinorCurriculum } from '../src/additional-minor-curricula.js';
import { linkedCurricula } from '../src/linked-curricula.js';
import { schools } from '../src/catalog.js';
import { minorGroupsFor } from '../src/minors.js';
import { getDegree, getMinor } from '../src/resolve.js';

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

// "Internship or senior project": CSC 498 (6 cr), or CSE 499 (3 cr) plus one more
// major elective. Electives fill their own group first; only the overflow counts here.
const projectPlan = {
  scope: 'dated',
  groups: [
    { id: 'electives', title: 'Major electives', rule: 'choose', credits: 12, courses: ['E1', 'E2', 'E3', 'E4', 'E5', 'E6'].map((code) => course(code)) },
    {
      id: 'project', title: 'Internship or senior project', rule: 'choose', credits: 6,
      options: { requiredFrom: ['P498', 'I499'], requiredFromCredits: 3, alsoCountsFrom: 'electives' },
      courses: [course('P498', 6), course('I499')],
    },
  ],
};

test('overflow: internship plus a fifth elective completes the 6-credit project requirement', () => {
  const [degree] = planProgress(projectPlan, null, ['E1', 'E2', 'E3', 'E4', 'E5', 'I499']).sections;
  assert.equal(group(degree, 'electives').earned, 12);
  assert.equal(group(degree, 'project').earned, 6);
  assert.equal(group(degree, 'project').complete, true);
  // The fifth elective is shown under electives as counted elsewhere, not listed twice.
  const fifth = group(degree, 'electives').courses.filter(({ status }) => status === 'elsewhere');
  assert.equal(fifth.length, 1);
  assert.equal(fifth[0].countedIn, 'Internship or senior project');
  assert.deepEqual(group(degree, 'project').courses.map(({ code }) => code), ['P498', 'I499']);
});

test('overflow: the senior project alone completes it, and electives stay in their own group', () => {
  const [degree] = planProgress(projectPlan, null, ['E1', 'E2', 'E3', 'E4', 'P498']).sections;
  assert.equal(group(degree, 'electives').earned, 12);
  assert.equal(group(degree, 'project').earned, 6);
});

test('overflow: extra electives without the internship or project still leave it unfinished', () => {
  const [degree] = planProgress(projectPlan, null, ['E1', 'E2', 'E3', 'E4', 'E5', 'E6']).sections;
  const project = group(degree, 'project');
  assert.equal(project.earned, 3);
  assert.equal(project.subsetShortfall, 3);
  const item = leftToDo(degree).items.find(({ id }) => id === 'project');
  assert.deepEqual(item.subset, { credits: 3, from: ['P498', 'I499'] });
  assert.deepEqual(item.alsoFrom, ['Major electives']);
});

test('overflow: with four electives, nothing spills into the project group', () => {
  const [degree] = planProgress(projectPlan, null, ['E1', 'E2', 'E3', 'E4']).sections;
  assert.equal(group(degree, 'electives').earned, 12);
  assert.equal(group(degree, 'project').earned, 0);
});

test('CSC (IUB structure): internship path and senior project path both complete the 6 credits', () => {
  const electives = ['CSC 417', 'CSC 421', 'CSC 425', 'CSC 445'];
  const [viaProject] = planProgress(cscAutumn2021, null, [...electives, 'CSC 498']).sections;
  assert.equal(group(viaProject, 'csc-published-project').complete, true);
  const [viaInternship] = planProgress(cscAutumn2021, null, [...electives, 'CSC 499', 'CSC 480']).sections;
  assert.equal(group(viaInternship, 'csc-published-electives').earned, 12);
  assert.equal(group(viaInternship, 'csc-published-project').complete, true);
  const [internshipOnly] = planProgress(cscAutumn2021, null, [...electives, 'CSE 499']).sections;
  assert.equal(group(internshipOnly, 'csc-published-project').remaining, 3);
});

test('CSC: no course-list groups remain, and every group is a countable requirement', () => {
  for (const record of [cscAutumn2021]) {
    assert.ok(record.groups.every(({ rule }) => rule === 'all' || rule === 'choose'));
    assert.ok(!record.groups.some(({ title }) => /schedule|listed/i.test(title)));
  }
});

// ---- The minor inside the degree total ----------------------------------------

const cscProgram = schools.flatMap(({ programs }) => programs).find(({ id }) => id === 'csc');
const environmentalScience = minorGroupsFor('csc').flatMap(({ minors }) => minors).find(({ name }) => name === 'Environmental Science');

// Every course of a record's requirement groups, up to each group's credits.
function finishAll(record, except = []) {
  const picked = [];
  for (const group of record.groups.filter(({ rule }) => rule === 'all' || rule === 'choose')) {
    let credits = 0;
    const required = new Set(group.options?.requiredFrom ?? []);
    for (const course of [...group.courses].sort((a, b) => required.has(b.code) - required.has(a.code))) {
      if (group.rule === 'choose' && credits >= group.credits) break;
      if (except.includes(course.code) || picked.includes(course.code)) continue;
      picked.push(course.code);
      credits += course.credits;
    }
  }
  return picked;
}

test('CSC: IUB’s 134 credits include the 15-credit minor', () => {
  const degree = getDegree(cscProgram, '2021', 'Autumn');
  const minor = getMinor(environmentalScience, cscProgram, { school: 'sets', year: '2021', semester: 'Autumn' });
  assert.equal(degree.minorCredits, 15);
  const [section] = planProgress(degree, minor, []).sections;
  assert.deepEqual(section.remaining, { min: 134, max: 134 });
  assert.equal(section.totals.tracked.target + section.minorShare.credits + section.unmapped, 134);
  assert.equal(section.unmapped, 3); // IUB says 59 core credits; its core list adds up to 56.
});

test('CSC: a student with 94 degree and 12 minor credits has 28 left, not 40', () => {
  const degree = getDegree(cscProgram, '2021', 'Autumn');
  const minor = getMinor(environmentalScience, cscProgram, { school: 'sets', year: '2021', semester: 'Autumn' });
  const electives = degree.groups.find(({ title }) => title === 'CSC major electives').courses.map(({ code }) => code);
  const left = ['CSC 430', 'CSC 430L', 'MAT 301', 'CSC 498', 'CSE 499', ...electives.slice(1)];
  const checked = [...new Set([...finishAll(degree, left), ...finishAll(minor, ['ENV 205'])])];
  const [degreeSection, minorSection] = planProgress(degree, minor, checked).sections;
  assert.equal(degreeSection.totals.tracked.earned, 94);
  assert.equal(minorSection.totals.tracked.earned, 12);
  assert.equal(degreeSection.done, 106);
  assert.deepEqual(degreeSection.remaining, { min: 28, max: 28 });
  assert.equal(leftToDo(degreeSection).creditsLeft + leftToDo(minorSection).creditsLeft + degreeSection.unmapped, 28);
});

test('a course the degree already uses is not counted again through the minor', () => {
  const group = (id, codes) => ({ id, title: id, rule: 'all', credits: codes.length * 3, courses: codes.map((code) => ({ code, title: code, credits: 3 })) });
  const degree = { scope: 'reference', publishedTotal: 12, minorCredits: 6, groups: [group('core', ['ABC 101', 'ABC 102'])] };
  const minor = { scope: 'reference', totalCredits: 6, groups: [group('minor', ['ABC 101', 'XYZ 201'])] };
  const [section] = planProgress(degree, minor, ['ABC 101', 'XYZ 201']).sections;
  assert.equal(section.done, 6);
  assert.deepEqual(section.remaining, { min: 6, max: 6 });
});

test('a degree whose total has no minor leaves the minor on top of it', () => {
  const cse = schools.flatMap(({ programs }) => programs).find(({ id }) => id === 'cse');
  const degree = getDegree(cse, '2025', 'Spring');
  assert.equal(degree.minorCredits, 0);
  assert.equal(planProgress(degree, null, []).sections[0].minorShare, null);
  assert.equal(getDegree(cse, '2022', 'Spring').minorCredits, 15);
});

test('every program: the credits left always equal the parts shown, with every minor', () => {
  let cases = 0;
  for (const school of schools) for (const program of school.programs) for (const [year, semester] of [['2021', 'Autumn'], ['2024', 'Spring'], ['2026', 'Autumn']]) {
    const degree = getDegree(program, year, semester);
    for (const minor of [null, ...minorGroupsFor(program.id).flatMap(({ minors }) => minors)]) {
      const record = getMinor(minor, program, { school: school.id, year, semester });
      const all = [...new Set([...finishAll(degree), ...finishAll(record ?? { groups: [] })])];
      for (const checked of [[], all.filter((_, index) => index % 2), all]) {
        const [section, minorSection] = planProgress(degree, record, checked).sections;
        if (!section.hasTarget) continue;
        const where = `${program.id} ${semester} ${year} + ${minor?.name ?? 'no minor'}, ${checked.length} ticked`;
        const parts = leftToDo(section).creditsLeft + (section.minorShare?.left ?? 0) + section.unmapped;
        assert.equal(section.remaining.min, parts, where);
        assert.equal(section.done + section.remaining.min, section.required.min, where);
        if (section.minorShare) assert.equal(section.minorShare.earned, Math.min(section.minorShare.credits, minorSection.totals.tracked.earned), where);
        cases += 1;
      }
    }
  }
  assert.ok(cases > 3000, `${cases} cases`);
});
