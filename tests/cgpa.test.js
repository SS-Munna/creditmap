import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, combine, requiredAverage, gradeFor, standing, gradePoint, formatGpa, gradeCodes, isUnfinished, cgpaWith, assignGrades, routeFor, retakeOptions, findRoutes, graduationAverage, pathFor, gainFromA } from '../src/cgpa.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);

test('grade points follow IUB’s Uniform Grading System', () => {
  const expected = { A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, 'D+': 1.3, D: 1, F: 0 };
  for (const [grade, points] of Object.entries(expected)) assert.equal(gradePoint(grade), points, grade);
  for (const grade of ['W', 'I', 'P', 'S', 'U', 'Y']) assert.equal(gradePoint(grade), null, grade);
  assert.equal(gradeCodes.length, 17);
});

test('CGPA is credit-weighted over letter grades only', () => {
  const result = summarize([
    { key: 'A', credits: 3, grade: 'A' },
    { key: 'B', credits: 3, grade: 'B' },
    { key: 'L', credits: 1, grade: 'A-' },
    { key: 'F', credits: 3, grade: 'F' },
    { key: 'W', credits: 3, grade: 'W' },
    { key: 'P', credits: 3, grade: 'P' },
    { key: 'N', credits: 3 },
  ]);
  // (12 + 9 + 3.7 + 0) / 10
  close(result.cgpa, 2.47);
  assert.equal(result.gpaCredits, 10);
  assert.equal(result.earned, 10);
  assert.equal(result.graded, 6);
  assert.equal(result.ungraded, 1);
});

test('no grades means no CGPA yet', () => {
  assert.equal(summarize([]).cgpa, null);
  assert.equal(summarize([{ key: 'X', credits: 3 }]).cgpa, null);
  assert.equal(formatGpa(null), '—');
  assert.equal(formatGpa(3.456), '3.46');
});

test('zero-credit courses do not change the CGPA', () => {
  const result = summarize([{ key: 'A', credits: 3, grade: 'B' }, { key: 'Z', credits: 0, grade: 'F' }]);
  close(result.cgpa, 3);
});

test('a planned retake replaces the old grade (latest grade counts)', () => {
  const current = [{ key: 'CSE201', credits: 3, grade: 'F' }, { key: 'ENG101', credits: 3, grade: 'A' }];
  const after = summarize(combine(current, [{ key: 'CSE201', credits: 3, grade: 'B' }]));
  close(after.cgpa, 3.5);
  assert.equal(after.gpaCredits, 6);
});

test('the average needed for a target accounts for retakes', () => {
  const current = [{ key: 'A1', credits: 30, grade: 'B' }];
  const goal = requiredAverage(current, [{ key: 'N1', credits: 15 }], 3.2);
  // (3.2 × 45 − 90) / 15 = 3.6
  close(goal.needed, 3.6);
  assert.equal(goal.reachable, true);
  assert.equal(gradeFor(goal.needed), 'A-');

  const retake = requiredAverage([{ key: 'R', credits: 3, grade: 'F' }, { key: 'K', credits: 3, grade: 'A' }], [{ key: 'R', credits: 3 }], 3.5);
  // The F is dropped: (3.5 × 6 − 12) / 3 = 3
  close(retake.needed, 3);
});

test('unreachable and already-met targets are reported', () => {
  const current = [{ key: 'A1', credits: 90, grade: 'C' }];
  const far = requiredAverage(current, [{ key: 'N', credits: 15 }], 3.9);
  assert.equal(far.reachable, false);
  close(far.best, (180 + 60) / 105);
  const met = requiredAverage(current, [{ key: 'N', credits: 3 }], 1.5);
  assert.equal(met.alreadyMet, true);
  assert.equal(requiredAverage(current, [], 3), null);
});

test('standing uses IUB’s thresholds', () => {
  assert.equal(standing(null), null);
  assert.equal(standing(1.99).label, 'On probation');
  assert.equal(standing(2).label, 'Good standing');
  assert.equal(standing(3.6).label, 'Cum Laude range');
  assert.equal(standing(3.8).label, 'Magna Cum Laude range');
  assert.equal(standing(3.95).label, 'Summa Cum Laude range');
});

test('isUnfinished: F, W, I, U and Y mean the course still needs doing; passing grades, P, S and no grade do not', () => {
  for (const grade of ['F', 'W', 'I', 'U', 'Y']) assert.equal(isUnfinished(grade), true, grade);
  for (const grade of ['A', 'B-', 'D', 'P', 'S', undefined, '']) assert.equal(isUnfinished(grade), false, String(grade));
});

// A student at 3.06: PHY 101 failed, MAT 104 at C+, the rest B to A.
const record = Object.entries({
  ANT101: ['A', 3], BDS109: ['A-', 3], CMN201: ['B+', 3], CSC101: ['B', 3], CSC101L: ['A', 1], ENG101: ['A', 3],
  ENG102: ['B', 3], ENG105: ['B+', 3], ENV212: ['A-', 3], MAT104: ['C+', 3], PHY101: ['F', 3],
}).map(([key, [grade, credits]]) => ({ key, grade, credits }));
const nextTerm = [{ key: 'MAT212', credits: 3 }, { key: 'PHY102', credits: 3 }, { key: 'CSE203', credits: 3 }];
const cgpaOf = (route) => summarize(combine(record, route.taking.map(({ key, credits }) => ({ key, credits, grade: route.grades[key] })))).cgpa;

test('assignGrades: lowest top grade, then lowers the biggest courses one step where the target still holds', () => {
  // 21 quality points over 6 credits: all at A- (22.2) is enough, B+ (19.8) is not; one course can drop to B+.
  const grades = assignGrades([{ key: 'X', credits: 3 }, { key: 'Y', credits: 3 }], 21);
  assert.deepEqual(Object.values(grades).sort(), ['A-', 'B+']);
  // A retake must beat its old grade, even when a lower grade would do.
  assert.equal(assignGrades([{ key: 'R', credits: 3, retakeOf: 'B' }], 0).R, 'B+');
  // Nothing improves on an A, but a retaken A has to be an A again to keep it.
  assert.equal(assignGrades([{ key: 'R', credits: 3, retakeOf: 'A' }], 0).R, 'A');
  // More than straight A's can give.
  assert.equal(assignGrades([{ key: 'X', credits: 3 }], 13), null);
});

test('routeFor: a retake replaces the old grade, and the route really reaches the target', () => {
  const route = routeFor(record, [...nextTerm, { key: 'PHY101', credits: 3, retakeOf: 'F' }], 3.4);
  assert.equal(route.reachable, true);
  assert.equal(route.retakes, 1);
  assert.equal(route.credits, 12);
  assert.ok(route.cgpa >= 3.4);
  close(route.cgpa, cgpaOf(route));
  assert.equal(routeFor(record, [], 3.4), null);
  assert.equal(routeFor(record, [{ key: 'X', credits: 3 }], 3.9).reachable, false);
});

test('retakeOptions: letter grades below A with credits, lowest grade first, skipping planned courses', () => {
  const keys = retakeOptions(record, new Set(['MAT104'])).map(({ key }) => key);
  assert.deepEqual(keys.slice(0, 3), ['PHY101', 'CSC101', 'ENG102']);
  assert.ok(!keys.includes('ANT101') && !keys.includes('MAT104') && !keys.includes('CSC101L'));
});

test('findRoutes: fewest courses first, easiest grades last, every route reaches the target', () => {
  const { routes } = findRoutes({ current: record, planned: nextTerm, target: 3.4, allowed: retakeOptions(record) });
  assert.deepEqual(routes.map(({ label }) => label), ['Fewest courses', 'Easiest grades']);
  assert.deepEqual(routes[0].taking.filter(({ retakeOf }) => retakeOf).map(({ key }) => key), ['PHY101']);
  assert.deepEqual(routes[1].taking.filter(({ retakeOf }) => retakeOf).map(({ key }) => key).sort(), ['MAT104', 'PHY101']);
  assert.ok(routes[1].topLevel < routes[0].topLevel, 'the easier route needs a lower top grade');
  for (const route of routes) assert.ok(cgpaOf(route) >= 3.4 - 1e-9, route.label);
});

test('findRoutes: no retakes when the planned courses are enough', () => {
  const { routes } = findRoutes({ current: record, planned: nextTerm, target: 3.2, allowed: [] });
  assert.equal(routes.length, 1);
  assert.equal(routes[0].retakes, 0);
});

test('findRoutes: skipped courses are never retaken, and the credit limit holds', () => {
  const allowed = retakeOptions(record).filter(({ key }) => key !== 'PHY101');
  const { routes } = findRoutes({ current: record, planned: nextTerm, target: 3.4, allowed, maxCredits: 12 });
  assert.ok(routes.length > 0);
  for (const route of routes) {
    assert.ok(!route.taking.some(({ key }) => key === 'PHY101'));
    assert.ok(route.credits <= 12);
  }
});

test('findRoutes: retakes alone can make a route, and an impossible target returns the best reachable CGPA', () => {
  const alone = findRoutes({ current: record, planned: [], target: 3.4, allowed: retakeOptions(record) });
  assert.ok(alone.routes.length > 0 && alone.routes.every(({ taking }) => taking.every(({ retakeOf }) => retakeOf)));
  const impossible = findRoutes({ current: record, planned: nextTerm, target: 3.9, allowed: [] });
  assert.equal(impossible.routes.length, 0);
  close(impossible.best, (summarize(record).quality + 36) / 40);
});

test('graduationAverage: the average needed over the credits left', () => {
  const now = summarize(record);
  const goal = graduationAverage(record, 100, 3.5);
  close(goal.needed, (3.5 * (now.gpaCredits + 100) - now.quality) / 100);
  assert.equal(goal.reachable, true);
  assert.equal(graduationAverage(record, 0, 3.5), null);
});

test('cgpaWith: previews a CGPA with changed grades, used for impact hints', () => {
  const now = summarize(record).cgpa;
  // Retaking the failed PHY 101 to an A: +12 quality points, same credits.
  close(cgpaWith(record, [{ key: 'PHY101', credits: 3, grade: 'A' }]), (summarize(record).quality + 12) / summarize(record).gpaCredits);
  assert.ok(cgpaWith(record, [{ key: 'PHY101', credits: 3, grade: 'A' }]) > now);
  // A new course at a low grade pulls it down.
  assert.ok(cgpaWith(record, [{ key: 'NEW101', credits: 3, grade: 'C' }]) < now);
  close(cgpaWith(record, []), now);
});

test('findRoutes: planning to retake an A course does not make a target unreachable', () => {
  const current = [{ key: 'A1', credits: 3, grade: 'A' }, { key: 'C1', credits: 3, grade: 'C' }];
  const { routes } = findRoutes({ current, planned: [{ key: 'A1', credits: 3 }], target: 2.5, allowed: [] });
  assert.deepEqual(routes[0].grades, { A1: 'A' });
});

// 12 credits, 27 quality points: CGPA 2.25. An A adds 9 (D1), 6 (C1) or 0 (A1) points.
const mixed = [
  { key: 'D1', credits: 3, grade: 'D' }, { key: 'C1', credits: 3, grade: 'C' }, { key: 'C2', credits: 3, grade: 'C' }, { key: 'A1', credits: 3, grade: 'A' },
];

test('pathFor: enough picks give a grade for each course that really reaches the target', () => {
  const path = pathFor({ current: mixed, picked: ['D1', 'C1'], target: 3.25 });
  assert.equal(path.status, 'enough');
  assert.deepEqual(Object.keys(path.route.grades).sort(), ['C1', 'D1']);
  assert.ok(cgpaWith(mixed, path.route.taking.map(({ key, credits }) => ({ key, credits, grade: path.route.grades[key] }))) >= 3.25);
  assert.deepEqual(path.rest.map(({ key }) => key), ['C2']);
});

test('pathFor: picks that fall short say how many more retakes or new credits it takes', () => {
  const path = pathFor({ current: mixed, picked: ['C1'], target: 3.4 });
  assert.equal(path.status, 'short');
  close(path.best, 33 / 12);
  // 40.8 points needed: D1 brings 42, C2 alone only 39.
  assert.equal(path.more, 1);
  assert.equal(path.rest[0].key, 'D1');
  assert.equal(pathFor({ current: mixed, picked: ['C1', 'D1'], target: 3.4 }).status, 'enough');
  // The new credits it names are enough at A, and one fewer is not.
  const withNew = (credits) => cgpaWith(mixed, [{ key: 'C1', credits: 3, grade: 'A' }, { key: 'N', credits, grade: 'A' }]);
  assert.ok(withNew(path.newCredits) >= 3.4 - 1e-9);
  assert.ok(withNew(path.newCredits - 1) < 3.4);
});

test('pathFor: a 4.00 needs every course below A, and new credits can never do it', () => {
  const path = pathFor({ current: [...mixed, { key: 'W1', credits: 3, grade: 'W' }], picked: ['C1'], target: 4 });
  assert.equal(path.more, 2);
  assert.equal(path.newCredits, null);
  assert.equal(pathFor({ current: mixed, picked: ['C1', 'C2', 'D1'], target: 4 }).status, 'enough');
});

test('pathFor: nothing picked is “met” or “empty”, and a course no longer on record is ignored', () => {
  assert.equal(pathFor({ current: mixed, target: 2 }).status, 'met');
  const empty = pathFor({ current: mixed, picked: ['GONE'], target: 3 });
  assert.equal(empty.status, 'empty');
  assert.equal(empty.more, 1);
  // No grades at all: nothing to retake, and no crash.
  const none = pathFor({ current: [], target: 3 });
  assert.equal(none.status, 'empty');
  assert.equal(none.more, null);
});

test('pathFor: planned courses count with the picks, and a planned retake is not counted twice', () => {
  const path = pathFor({ current: mixed, planned: [{ key: 'N1', credits: 3 }, { key: 'D1', credits: 3 }], picked: ['D1'], target: 3 });
  assert.deepEqual(path.route.taking.map(({ key }) => key), ['N1', 'D1']);
  assert.equal(path.route.credits, 6);
  assert.equal(path.route.taking[1].retakeOf, 'D');
});

test('gainFromA: what an A adds shrinks as later courses are graded', () => {
  const start = [{ key: 'F1', credits: 3, grade: 'F' }, { key: 'C1', credits: 3, grade: 'C' }, { key: 'B1', credits: 3, grade: 'B' }];
  const later = [...start, { key: 'A1', credits: 3, grade: 'A' }, { key: 'B2', credits: 3, grade: 'B+' }, { key: 'A2', credits: 3, grade: 'A' }];
  assert.equal(gainFromA(start, 'F1').toFixed(2), '1.33');
  assert.equal(gainFromA(later, 'F1').toFixed(2), '0.67');
  assert.equal(gainFromA(later, 'C1').toFixed(2), '0.33');
  for (const { key, credits } of later) {
    const real = cgpaWith(later, [{ key, credits, grade: 'A' }]) - summarize(later).cgpa;
    assert.ok(Math.abs(gainFromA(later, key) - real) < 1e-9, key);
  }
});

test('gainFromA: new courses next semester spread the gain, matching pathFor', () => {
  const current = [{ key: 'F1', credits: 3, grade: 'F' }, { key: 'C1', credits: 3, grade: 'C' }, { key: 'B1', credits: 12, grade: 'B' }];
  const planned = [{ key: 'N1', credits: 3 }, { key: 'N2', credits: 3 }, { key: 'N3', credits: 3 }];
  assert.equal(gainFromA(current, 'F1').toFixed(2), '0.67');
  assert.equal(gainFromA(current, 'F1', 9).toFixed(2), '0.44');
  const best = (picked) => pathFor({ current, planned, picked, target: 4 }).best;
  assert.ok(Math.abs(best(['F1']) - best([]) - gainFromA(current, 'F1', 9)) < 1e-9);
});

test('gainFromA: a course without a grade, and cases with nothing to add', () => {
  const current = [{ key: 'B1', credits: 3, grade: 'B' }, { key: 'NEW', credits: 3, grade: '' }, { key: 'A1', credits: 3, grade: 'A' }, { key: 'Z', credits: 0, grade: 'C' }];
  assert.equal(gainFromA(current, 'NEW').toFixed(2), '0.17');
  assert.equal(gainFromA(current, 'A1'), 0);
  assert.equal(gainFromA(current, 'Z'), 0);
  assert.equal(gainFromA(current, 'missing'), 0);
  assert.equal(gainFromA([{ key: 'NEW', credits: 3, grade: '' }], 'NEW'), 0);
});
