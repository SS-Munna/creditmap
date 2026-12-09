import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, combine, requiredAverage, gradeFor, standing, gradePoint, formatGpa, gradeCodes, isUnfinished } from '../src/cgpa.js';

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
