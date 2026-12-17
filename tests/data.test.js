// Dataset invariants and a sweep of every offered program, intake term and minor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { schools } from '../src/catalog.js';
import { minorGroupsFor } from '../src/minors.js';
import { getDegree, getMinor, getEdition, semesters } from '../src/resolve.js';
import { planProgress, courseKey } from '../src/progress.js';

const firstYear = 1993;
const lastYear = 2027;
const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => String(firstYear + index));
const programs = schools.flatMap((school) => school.programs.map((program) => ({ school, program })));

function* combinations() {
  for (const { school, program } of programs) {
    const minors = [null, { name: 'Declared minor' }, ...minorGroupsFor(program.id).flatMap(({ minors }) => minors)];
    for (const year of years) {
      for (const semester of semesters) {
        const plan = { school: school.id, major: program.id, semester, year };
        const degree = getDegree(program, year, semester);
        for (const minor of minors) yield { program, plan, degree, minor, minorRecord: getMinor(minor, program, plan) };
      }
    }
  }
}

function checkRecord(label, record) {
  assert.ok(['dated', 'reference'].includes(record.scope), `${label}: record scope must be explicit, got ${record.scope}`);
  const ids = new Set();
  const credits = new Map();
  const codes = new Set(record.groups.flatMap(({ courses }) => courses.map(({ code }) => courseKey(code))));
  for (const group of record.groups) {
    assert.ok(group.id, `${label}: group without id`);
    assert.ok(!ids.has(group.id), `${label}: duplicate group id ${group.id}`);
    ids.add(group.id);
    assert.ok(['all', 'choose', 'observed'].includes(group.rule), `${label}/${group.id}: rule ${group.rule}`);
    if (group.scope) assert.ok(['dated', 'reference'].includes(group.scope), `${label}/${group.id}: scope ${group.scope}`);
    // A group that also counts other lists (options.alsoCountsFrom) can draw on their credits.
    const sources = [group.options?.alsoCountsFrom ?? []].flat();
    for (const sourceId of sources) assert.ok(record.groups.some(({ id }) => id === sourceId), `${label}/${group.id}: alsoCountsFrom ${sourceId} not in this record`);
    const available = [group, ...record.groups.filter(({ id }) => sources.includes(id))]
      .reduce((sum, { courses }) => sum + courses.reduce((total, entry) => total + entry.credits, 0), 0);
    if (group.rule === 'choose') {
      assert.ok(Number.isFinite(group.credits), `${label}/${group.id}: choose group needs a credit target`);
      assert.ok(group.credits <= available, `${label}/${group.id}: target ${group.credits} exceeds ${available} listed`);
    }
    for (const required of group.options?.requiredFrom ?? []) {
      assert.ok(group.courses.some(({ code }) => code === required), `${label}/${group.id}: requiredFrom ${required} not listed`);
    }
    if (group.options?.requiredFromCredits) assert.ok(group.options.requiredFromCredits <= group.credits, `${label}/${group.id}: subset exceeds target`);
    for (const entry of group.courses) {
      assert.equal(typeof entry.code, 'string', `${label}/${group.id}: code`);
      assert.equal(typeof entry.title, 'string', `${label}/${group.id}: title for ${entry.code}`);
      assert.ok(Number.isFinite(entry.credits) && entry.credits >= 0, `${label}/${group.id}: credits for ${entry.code}`);
      const key = courseKey(entry.code);
      if (credits.has(key)) assert.equal(credits.get(key), entry.credits, `${label}: ${entry.code} has conflicting credits`);
      credits.set(key, entry.credits);
      for (const alias of entry.aliases ?? []) {
        assert.ok(!codes.has(courseKey(alias)), `${label}: alias ${alias} collides with a listed course code`);
      }
    }
  }
}

test('every resolved degree and minor record satisfies the dataset invariants', () => {
  const seen = new Set();
  for (const { program, plan, degree, minorRecord, minor } of combinations()) {
    if (!seen.has(degree)) {
      seen.add(degree);
      checkRecord(`${program.id} ${plan.semester} ${plan.year}`, degree);
    }
    if (minorRecord && !seen.has(minorRecord)) {
      seen.add(minorRecord);
      checkRecord(`minor ${minor.name} for ${program.id}`, minorRecord);
    }
  }
  assert.ok(seen.size > 30);
});

test('every program, term and minor produces finite, non-negative progress', () => {
  let count = 0;
  for (const { program, plan, degree, minorRecord } of combinations()) {
    const all = [degree, minorRecord].flatMap((record) => record?.groups ?? []).flatMap(({ courses }) => courses.map(({ code }) => code));
    for (const checked of [[], all]) {
      const progress = planProgress(degree, minorRecord, checked);
      for (const section of progress.sections) {
        for (const value of [section.remaining.min, section.remaining.max, section.totals.tracked.earned, section.totals.tracked.target]) {
          assert.ok(Number.isFinite(value) && value >= 0, `${program.id} ${plan.semester} ${plan.year}: bad value ${value}`);
        }
        for (const group of section.groups) {
          if (group.remaining !== null) assert.ok(group.earned <= group.credits, `${program.id}/${group.id}: earned exceeds target`);
        }
      }
      count += 1;
    }
  }
  assert.ok(count > 1000);
});

test('catalog editions switch exactly at their published boundaries', () => {
  const find = (id) => programs.find(({ program }) => program.id === id).program;
  const cases = [
    ['cse', '2023', 'Autumn', 'Curriculum 2'],
    ['cse', '2024', 'Spring', 'Curriculum 01'],
    ['economics', '2022', 'Autumn', 'Catalogue 1'],
    ['economics', '2023', 'Spring', 'Catalogue 2'],
    ['economics', '2025', 'Summer', 'Catalogue 2'],
    ['economics', '2025', 'Autumn', 'Catalogue 3'],
    ['marketing', '2022', 'Autumn', 'Curriculum 1'],
    ['marketing', '2023', 'Spring', 'Curriculum 2'],
    ['marketing', '2025', 'Autumn', 'Curriculum 3'],
  ];
  for (const [id, year, semester, name] of cases) assert.equal(getEdition(find(id), year, semester)?.name, name, `${id} ${semester} ${year}`);

  const linkedRange = (id, year, semester) => {
    const record = getDegree(find(id), year, semester);
    return `${record.from ?? ''}..${record.to ?? ''}`;
  };
  assert.equal(linkedRange('finance', '2022', 'Autumn'), '..2022-Autumn');
  assert.equal(linkedRange('finance', '2023', 'Spring'), '2023-Spring..2025-Summer');
  assert.equal(linkedRange('finance', '2025', 'Autumn'), '2025-Autumn..');

  const accounting = (year, semester) => getDegree(find('accounting'), year, semester).title;
  assert.match(accounting('2022', 'Autumn'), /Curriculum 3/);
  assert.match(accounting('2023', 'Spring'), /Curriculum 2/);
  assert.match(accounting('2025', 'Summer'), /Curriculum 2/);
  assert.match(accounting('2025', 'Autumn'), /Curriculum 1/);
});

test('course codes corrected against IUB’s published pages (2 Dec 2026) stay corrected', () => {
  const codes = new Set();
  // Hand-written records only: SCM 490 is a real course in the Supply Chain Management major.
  for (const { degree, minorRecord } of combinations()) {
    for (const record of [degree, minorRecord]) {
      if (record?.imported) continue;
      for (const group of record?.groups ?? []) for (const entry of group.courses) codes.add(courseKey(entry.code));
    }
  }
  // Business core: IUB lists MGT 490 Strategic Management, not SCM 490.
  assert.ok(codes.has('MGT490') && !codes.has('SCM490'));
  // Project Management is SCM 480; Management Science in the MIS minor is SCM 340.
  assert.ok(codes.has('SCM480') && !codes.has('SCM481'));
  assert.ok(codes.has('SCM340') && !codes.has('MGT340'));
});

test('same-major minors and explicit exclusions are not offered', () => {
  for (const { program } of programs) {
    const ids = minorGroupsFor(program.id).flatMap(({ minors }) => minors.map(({ id }) => id));
    assert.ok(!ids.includes(program.id), `${program.id} offers its own minor`);
  }
  const envIds = minorGroupsFor('environmental-science').flatMap(({ minors }) => minors.map(({ id }) => id));
  assert.ok(!envIds.includes('environmental-management'));
});
