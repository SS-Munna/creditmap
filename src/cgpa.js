// CGPA rules, from IUB's Uniform Grading System (Controller of Examinations,
// 19 April 2026) and the Green Books for Autumn 2021 and Autumn 2026.
//
// - Letter grades A to F carry the grade points below.
// - Only the latest grade of a retaken course counts toward the CGPA. CreditMap keeps
//   one row per course, so the student enters the latest grade.
// - IUB lists W, I, P, S, U and Y at 0 points without saying whether they count in the
//   CGPA's credits. CreditMap leaves them out of the CGPA (assumption, shown on screen).
//   An I becomes an F if the work isn't finished by the end of the next semester.

export const gradeScale = [
  ['A', 4.0, '90% and above'],
  ['A-', 3.7, '85–89%'],
  ['B+', 3.3, '80–84%'],
  ['B', 3.0, '75–79%'],
  ['B-', 2.7, '70–74%'],
  ['C+', 2.3, '65–69%'],
  ['C', 2.0, '60–64%'],
  ['C-', 1.7, '55–59%'],
  ['D+', 1.3, '50–54%'],
  ['D', 1.0, '45–49%'],
  ['F', 0.0, 'below 45%'],
];

export const otherGrades = [
  ['W', 'Withdrawal'],
  ['I', 'Incomplete'],
  ['P', 'Pass'],
  ['S', 'Satisfactory'],
  ['U', 'Unsatisfactory'],
  ['Y', 'Audit'],
];

const points = new Map(gradeScale.map(([grade, value]) => [grade, value]));
const earnsCredit = new Set(['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'P', 'S']);
export const gradeCodes = [...points.keys(), ...otherGrades.map(([grade]) => grade)];

// A course with one of these grades hasn't been completed: it doesn't count as done
// in the planner (F, W, I, U and Y earn no credit).
export const isUnfinished = (grade) => Boolean(grade) && !earnsCredit.has(grade);

export const gradePoint = (grade) => (points.has(grade) ? points.get(grade) : null);

// courses: [{ key, credits, grade }]
export function summarize(courses) {
  let quality = 0;
  let gpaCredits = 0;
  let earned = 0;
  let graded = 0;
  let ungraded = 0;
  for (const { credits = 0, grade } of courses) {
    if (!grade) {
      ungraded += 1;
      continue;
    }
    graded += 1;
    if (earnsCredit.has(grade)) earned += credits;
    const value = gradePoint(grade);
    if (value === null || credits <= 0) continue;
    quality += value * credits;
    gpaCredits += credits;
  }
  return { quality, gpaCredits, earned, graded, ungraded, cgpa: gpaCredits ? quality / gpaCredits : null };
}

// Planned grades replace the current grade of the same course (a retake), as IUB
// counts only the latest grade.
export function combine(current, planned) {
  const byKey = new Map(current.map((course) => [course.key, course]));
  for (const course of planned) byKey.set(course.key, course);
  return [...byKey.values()];
}

// The average grade point needed over the planned credits to reach a target CGPA,
// given the current courses (retakes replace their old grade).
export function requiredAverage(current, planned, target) {
  const plannedKeys = new Set(planned.map(({ key }) => key));
  const kept = summarize(current.filter(({ key }) => !plannedKeys.has(key)));
  const plannedCredits = planned.reduce((sum, { credits = 0 }) => sum + (credits > 0 ? credits : 0), 0);
  if (!plannedCredits || !Number.isFinite(target)) return null;
  const needed = (target * (kept.gpaCredits + plannedCredits) - kept.quality) / plannedCredits;
  const best = summarize([...current.filter(({ key }) => !plannedKeys.has(key)), ...planned.map((course) => ({ ...course, grade: 'A' }))]).cgpa;
  return { needed, plannedCredits, reachable: needed <= 4.0, alreadyMet: needed <= 0, best };
}

// The lowest letter grade whose points reach a needed average.
export function gradeFor(average) {
  if (average <= 0) return 'D';
  const fit = [...gradeScale].reverse().find(([, value]) => value >= average);
  return fit ? fit[0] : null;
}

export function standing(cgpa) {
  if (cgpa === null) return null;
  if (cgpa < 2) return { label: 'On probation', note: 'IUB places students below 2.00 on probation; talk to your advisor.', tone: 'warn' };
  if (cgpa >= 3.95) return { label: 'Summa Cum Laude range', note: '3.95 or more at graduation.', tone: 'good' };
  if (cgpa >= 3.8) return { label: 'Magna Cum Laude range', note: '3.80–3.94 at graduation.', tone: 'good' };
  if (cgpa >= 3.6) return { label: 'Cum Laude range', note: '3.60–3.79 at graduation.', tone: 'good' };
  return { label: 'Good standing', note: 'IUB requires at least 2.00 to graduate.', tone: 'ok' };
}

export const formatGpa = (value) => (value === null || !Number.isFinite(value) ? '—' : value.toFixed(2));
