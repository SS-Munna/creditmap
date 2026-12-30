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

// The CGPA if some courses get these grades (a retake replaces the old grade).
// Used for what-if previews and retake impact hints.
export const cgpaWith = (current, changes) => summarize(combine(current, changes)).cgpa;

// How much an A in one course raises the CGPA, whether it replaces a grade or is the first
// one. newCredits: other new courses taken alongside it, which spread its effect.
export function gainFromA(current, key, newCredits = 0) {
  const { quality, gpaCredits } = summarize(current);
  const course = current.find((entry) => entry.key === key);
  if (!course || !(course.credits > 0) || !gpaCredits) return 0;
  const old = gradePoint(course.grade);
  if (old !== null) return ((4 - old) * course.credits) / (gpaCredits + newCredits);
  return (quality + 4 * course.credits) / (gpaCredits + course.credits) - quality / gpaCredits;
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

// ---- Routes to a target CGPA ----------------------------------------------
//
// A route is the set of courses taken next semester (the planned courses plus any
// retakes) and a grade for each that reaches the target. Retaking a course replaces
// its old grade, so it adds quality points without adding CGPA credits.

const tolerance = 1e-9;
// Passing letters, lowest first: D, D+, ... A.
const letters = gradeScale.filter(([, value]) => value >= 1).map(([grade, value]) => ({ grade, value })).reverse();

// The lowest passing letter a course may be given: any pass for a new course, and
// something better than the old grade for a retake. A retaken A has to be an A again,
// because only the latest grade counts.
function floorLevel(retakeOf) {
  const old = gradePoint(retakeOf);
  if (old === null) return 0;
  const better = letters.findIndex(({ value }) => value > old + tolerance);
  return better < 0 ? letters.length - 1 : better;
}

// Grades for the courses in a route that bring in at least `neededQuality` quality
// points with the lowest top grade, then as many courses as possible one step lower.
// taking: [{ key, credits, retakeOf? }] with credits > 0. Returns { key: grade } or null.
export function assignGrades(taking, neededQuality) {
  const floors = taking.map(({ retakeOf }) => floorLevel(retakeOf));
  const quality = (levels) => levels.reduce((sum, level, index) => sum + letters[level].value * taking[index].credits, 0);
  const enough = (levels) => quality(levels) + tolerance >= neededQuality;
  let levels = null;
  for (let top = 0; top < letters.length && !levels; top += 1) {
    const candidate = floors.map((floor) => Math.max(floor, top));
    if (enough(candidate)) levels = candidate;
  }
  if (!levels) return null;
  // Lower one step where the target still holds, biggest courses first (most work saved).
  const top = Math.max(...levels);
  const order = taking.map((_, index) => index).sort((a, b) => taking[b].credits - taking[a].credits);
  for (const index of order) {
    if (levels[index] !== top || levels[index] === floors[index]) continue;
    levels[index] -= 1;
    if (!enough(levels)) levels[index] += 1;
  }
  return Object.fromEntries(taking.map(({ key }, index) => [key, letters[levels[index]].grade]));
}

// One route: the needed average over the courses taken, a grade for each, and the CGPA
// that results. current: [{ key, credits, grade }]; taking: [{ key, credits, retakeOf? }].
export function routeFor(current, taking, target) {
  const keys = new Set(taking.map(({ key }) => key));
  const kept = summarize(current.filter(({ key }) => !keys.has(key)));
  const credits = taking.reduce((sum, course) => sum + course.credits, 0);
  if (!credits || !Number.isFinite(target)) return null;
  const totalCredits = kept.gpaCredits + credits;
  const neededQuality = target * totalCredits - kept.quality;
  const needed = neededQuality / credits;
  const best = (kept.quality + 4 * credits) / totalCredits;
  const retakes = taking.filter(({ retakeOf }) => retakeOf).length;
  const base = { taking, credits, needed, best, retakes };
  if (needed > 4 + tolerance) return { ...base, reachable: false };
  const grades = assignGrades(taking, neededQuality);
  if (!grades) return { ...base, reachable: false };
  const earned = taking.reduce((sum, { key, credits: courseCredits }) => sum + gradePoint(grades[key]) * courseCredits, 0);
  const levelOf = (grade) => letters.findIndex((letter) => letter.grade === grade);
  const topLevel = Math.max(...Object.values(grades).map(levelOf));
  const anyPass = taking.every(({ key, retakeOf }) => levelOf(grades[key]) === floorLevel(retakeOf));
  return { ...base, reachable: true, grades, top: letters[topLevel].grade, topLevel, anyPass, cgpa: (kept.quality + earned) / totalCredits };
}

// Courses whose retake could raise the CGPA: a letter grade below A and some credits.
export function retakeOptions(current, plannedKeys = new Set()) {
  return current
    .filter(({ key, credits, grade }) => !plannedKeys.has(key) && credits > 0 && gradePoint(grade) !== null && gradePoint(grade) < 4)
    .sort((a, b) => gradePoint(a.grade) - gradePoint(b.grade) || b.credits - a.credits || a.key.localeCompare(b.key));
}

// Routes to a target next semester.
//   current: finished courses [{ key, credits, grade }]
//   planned: courses already planned [{ key, credits }] (a key in current is a retake)
//   allowed: courses the student is willing to retake (from retakeOptions)
//   maxCredits: optional limit on the semester's credits
// Returns { routes: [{ label, ...route }], best } where best is the highest CGPA any
// allowed route can reach. Routes run from fewest courses to easiest grades.
export function findRoutes({ current, planned, target, allowed, maxCredits = null }) {
  const gradeOf = new Map(current.map(({ key, grade }) => [key, grade]));
  const base = planned.filter(({ credits }) => credits > 0).map(({ key, credits }) => ({ key, credits, retakeOf: gradeOf.get(key) }));
  const plannedKeys = new Set(planned.map(({ key }) => key));
  const options = allowed
    .filter(({ key, credits, grade }) => !plannedKeys.has(key) && credits > 0 && gradePoint(grade) !== null && gradePoint(grade) < 4)
    .map(({ key, credits, grade }) => ({ key, credits, retakeOf: grade }));
  const fits = (list) => !maxCredits || list.reduce((sum, { credits }) => sum + credits, 0) <= maxCredits;

  // Each prefix of an ordering is one possible route.
  const prefixes = (order) => {
    const out = [base];
    let list = base;
    for (const option of order) {
      const next = [...list, option];
      if (!fits(next)) continue;
      list = next;
      out.push(list);
    }
    return out.map((taking) => routeFor(current, taking, target)).filter(Boolean);
  };
  const gain = ({ credits, retakeOf }) => (4 - gradePoint(retakeOf)) * credits;
  // Biggest gain first reaches the target with the fewest retakes.
  const byGain = prefixes([...options].sort((a, b) => gain(b) - gain(a) || gradePoint(a.retakeOf) - gradePoint(b.retakeOf)));
  // Lowest old grade first lowers the grades needed in every course.
  const byGrade = prefixes([...options].sort((a, b) => gradePoint(a.retakeOf) - gradePoint(b.retakeOf) || b.credits - a.credits));

  const best = Math.max(-Infinity, ...[...byGain, ...byGrade].map((route) => route.best));
  const reachable = [...byGain, ...byGrade].filter((route) => route.reachable);
  if (!reachable.length) return { routes: [], best: Number.isFinite(best) ? best : null };

  // Keep routes no other route beats on both counts (retakes and top grade).
  const better = (a, b) => a.retakes <= b.retakes && a.topLevel <= b.topLevel && (a.retakes < b.retakes || a.topLevel < b.topLevel || a.needed < b.needed - tolerance);
  const seen = new Set();
  const front = reachable
    .filter((route) => !reachable.some((other) => other !== route && better(other, route)))
    .filter((route) => {
      const id = route.taking.map(({ key }) => key).sort().join('|');
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .sort((a, b) => a.retakes - b.retakes || a.needed - b.needed);

  const picked = front.length <= 3 ? front : [front[0], front[Math.floor((front.length - 1) / 2)], front.at(-1)];
  const labels = picked.length === 1 ? ['Your route']
    : picked.length === 2 ? ['Fewest courses', 'Easiest grades']
    : ['Fewest courses', 'Balanced', 'Easiest grades'];
  return { routes: picked.map((route, index) => ({ ...route, label: labels[index] })), best };
}

// "Choose my path": the student picks the retakes, and this says which grade each course
// needs, or how much more is needed when the picks can't reach the target.
//   planned: courses already planned [{ key, credits }] (a key in current is a retake)
//   picked: keys of finished courses the student wants to retake
// Returns { status, now, route, best, rest, more, newCredits }:
//   status       'enough' (route has the grades), 'short', or with nothing chosen 'met' or 'empty'
//   best         the CGPA with straight A's in the chosen courses
//   rest         courses not chosen yet, the most helpful first
//   more         how many of `rest` it takes to reach the target (every course at A is 4.00,
//                so this is null only when nothing has a letter grade yet)
//   newCredits   new credits at A that would do it instead, or null for a 4.00
export function pathFor({ current, planned = [], picked = [], target }) {
  const gradeOf = new Map(current.map(({ key, grade }) => [key, grade]));
  const plannedKeys = new Set(planned.map(({ key }) => key));
  const chosen = new Set(picked);
  const gain = ({ credits, retakeOf }) => (4 - gradePoint(retakeOf)) * credits;
  const options = retakeOptions(current, plannedKeys).map(({ key, credits, grade }) => ({ key, credits, retakeOf: grade }));
  const taking = [
    ...planned.filter(({ credits }) => credits > 0).map(({ key, credits }) => ({ key, credits, retakeOf: gradeOf.get(key) })),
    ...options.filter(({ key }) => chosen.has(key)),
  ];
  const rest = options.filter(({ key }) => !chosen.has(key)).sort((a, b) => gain(b) - gain(a));
  const now = summarize(current).cgpa;
  const route = taking.length ? routeFor(current, taking, target) : null;
  if (route?.reachable) return { status: 'enough', now, route, best: route.best, rest };
  if (!route && now !== null && now + tolerance >= target) return { status: 'met', now, route: null, best: now, rest };

  // With straight A's, each retake adds its gain and no credits, so taking the biggest
  // gains first finds the smallest number of extra retakes.
  const straightA = (list) => summarize(combine(current, list.map((course) => ({ ...course, grade: 'A' }))));
  const ceiling = straightA(taking);
  const count = rest.findIndex((_, index) => straightA([...taking, ...rest.slice(0, index + 1)]).cgpa + tolerance >= target);
  const missing = target * ceiling.gpaCredits - ceiling.quality;
  return {
    status: route ? 'short' : 'empty',
    now,
    route,
    best: ceiling.cgpa,
    rest,
    more: count < 0 ? null : count + 1,
    newCredits: target < 4 ? Math.max(0, Math.ceil(missing / (4 - target) - tolerance)) : null,
  };
}

// The average needed over the credits left to graduate (no retakes).
export function graduationAverage(current, creditsLeft, target) {
  if (!creditsLeft || creditsLeft <= 0) return null;
  const now = summarize(current);
  const total = now.gpaCredits + creditsLeft;
  const needed = (target * total - now.quality) / creditsLeft;
  return { needed, creditsLeft, best: (now.quality + 4 * creditsLeft) / total, reachable: needed <= 4 + tolerance, alreadyMet: needed <= 1 };
}
