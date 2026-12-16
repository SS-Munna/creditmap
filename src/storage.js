// Browser storage helpers. Saved data can be stale, malformed or blocked, so every
// read is validated and every failure falls back to empty data.
//
// The student's plan, courses and grades are saved in this browser on this device
// (localStorage). Nothing is uploaded. Older versions kept ticks per plan in
// sessionStorage; readMyCourses moves them into the single course record once.
import { courseKey } from './progress.js';
import { gradeCodes } from './cgpa.js';

export const emptyPlan = { school: '', major: '', minor: '', otherMinor: '', semester: '', year: '' };

export const storageKeys = {
  plan: 'creditmap:plan',
  planOpen: 'creditmap:plan-open',
  courses: 'creditmap:my-courses',
  planned: 'creditmap:planned',
  iras: 'creditmap:iras-cgpa',
  target: 'creditmap:target-cgpa',
  routeOptions: 'creditmap:route-options',
  legacyChecks: 'creditmap:course-checks',
};

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function readFrom(area, key) {
  try {
    const raw = globalThis[area]?.getItem(key);
    return raw == null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeTo(area, key, value) {
  try {
    globalThis[area]?.setItem(key, JSON.stringify(value));
  } catch {
    // The planner also works when browser storage is disabled.
  }
}

export const readSession = (key) => readFrom('sessionStorage', key);
export const writeSession = (key, value) => writeTo('sessionStorage', key, value);
export const readLocal = (key) => readFrom('localStorage', key);
export const writeLocal = (key, value) => writeTo('localStorage', key, value);

export function removeLocal(keys) {
  for (const key of keys) {
    try {
      globalThis.localStorage?.removeItem(key);
      globalThis.sessionStorage?.removeItem(key);
    } catch {
      // Nothing to clear when storage is blocked.
    }
  }
}

export function readSavedPlan() {
  const saved = readLocal(storageKeys.plan) ?? readSession(storageKeys.plan);
  if (!isRecord(saved)) return { ...emptyPlan };
  return Object.fromEntries(Object.keys(emptyPlan).map((field) => (
    [field, typeof saved[field] === 'string' ? saved[field] : emptyPlan[field]]
  )));
}

export function readPlanOpen() {
  return (readLocal(storageKeys.planOpen) ?? readSession(storageKeys.planOpen)) === true;
}

// Legacy format: { "<school>:<major>:<year>:<semester>": ["ENV206", ...] }.
export function readSavedChecks() {
  const saved = readSession(storageKeys.legacyChecks);
  if (!isRecord(saved)) return {};
  return Object.fromEntries(Object.entries(saved)
    .filter(([, entries]) => Array.isArray(entries))
    .map(([key, entries]) => [key, [...new Set(entries.filter((entry) => typeof entry === 'string').map(courseKey))]]));
}

// One course entry: { code, title?, credits?, grade? }, keyed by its compact code.
export function sanitizeCourses(saved) {
  if (!isRecord(saved)) return {};
  const courses = {};
  for (const [rawKey, entry] of Object.entries(saved)) {
    if (!isRecord(entry) || typeof entry.code !== 'string' || !entry.code.trim()) continue;
    const key = courseKey(rawKey || entry.code);
    const credits = Number(entry.credits);
    courses[key] = {
      code: entry.code.trim().slice(0, 20),
      ...(typeof entry.title === 'string' && entry.title.trim() ? { title: entry.title.trim().slice(0, 120) } : {}),
      ...(Number.isFinite(credits) && credits >= 0 && credits <= 12 ? { credits } : {}),
      ...(gradeCodes.includes(entry.grade) ? { grade: entry.grade } : {}),
      // Planned only: a retake that a target route suggested, not one the student added.
      ...(entry.auto === true ? { auto: true } : {}),
    };
  }
  return courses;
}

export function readMyCourses() {
  const saved = readLocal(storageKeys.courses);
  if (saved !== null) return sanitizeCourses(saved);
  // First visit after the upgrade: merge every plan's old session ticks.
  const merged = {};
  for (const entries of Object.values(readSavedChecks())) {
    for (const key of entries) merged[key] = { code: key };
  }
  return merged;
}

export const readPlanned = () => sanitizeCourses(readLocal(storageKeys.planned));

export function readNumber(key) {
  const value = readLocal(key);
  return typeof value === 'string' ? value.slice(0, 6) : '';
}

// Target-route settings: courses the student won't retake, and an optional credit limit.
export function readRouteOptions() {
  const saved = readLocal(storageKeys.routeOptions);
  if (!isRecord(saved)) return { skip: [], maxCredits: null };
  const skip = Array.isArray(saved.skip) ? [...new Set(saved.skip.filter((key) => typeof key === 'string').map(courseKey))] : [];
  const limit = Number(saved.maxCredits);
  return { skip, maxCredits: saved.maxCredits != null && Number.isFinite(limit) && limit > 0 && limit <= 40 ? limit : null };
}
