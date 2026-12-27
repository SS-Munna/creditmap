// Browser storage helpers. Saved data can be stale, malformed or blocked, so every
// read is validated and every failure falls back to empty data.
//
// The student's plan, courses and grades are kept only for this browser tab
// (sessionStorage): they survive a reload and are gone when the tab is closed.
// Nothing is uploaded. Two older formats are moved in once:
// - December 2026 builds saved to the device (localStorage); moveDeviceData copies that
//   into the tab and deletes it from the device.
// - Earlier builds kept ticks per plan; readMyCourses merges them into one record.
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

export const readStored = (key) => readFrom('sessionStorage', key);
export const writeStored = (key, value) => writeTo('sessionStorage', key, value);

// Copies anything an older build saved on the device into this tab, then deletes it
// from the device, so closing the tab really removes it. Run once, before reading.
export function moveDeviceData() {
  for (const key of Object.values(storageKeys)) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw == null) continue;
      if (globalThis.sessionStorage?.getItem(key) == null) globalThis.sessionStorage?.setItem(key, raw);
      globalThis.localStorage.removeItem(key);
    } catch {
      // Blocked storage: nothing to move.
    }
  }
}

// Removes the keys from this tab, and from the device in case an old copy is left.
export function removeStored(keys) {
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
  const saved = readStored(storageKeys.plan);
  if (!isRecord(saved)) return { ...emptyPlan };
  return Object.fromEntries(Object.keys(emptyPlan).map((field) => (
    [field, typeof saved[field] === 'string' ? saved[field] : emptyPlan[field]]
  )));
}

export function readPlanOpen() {
  return readStored(storageKeys.planOpen) === true;
}

// Legacy format: { "<school>:<major>:<year>:<semester>": ["ENV206", ...] }.
export function readSavedChecks() {
  const saved = readStored(storageKeys.legacyChecks);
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
  const saved = readStored(storageKeys.courses);
  if (saved !== null) return sanitizeCourses(saved);
  // No course record yet: merge every plan's old ticks.
  const merged = {};
  for (const entries of Object.values(readSavedChecks())) {
    for (const key of entries) merged[key] = { code: key };
  }
  return merged;
}

export const readPlanned = () => sanitizeCourses(readStored(storageKeys.planned));

export function readNumber(key) {
  const value = readStored(key);
  return typeof value === 'string' ? value.slice(0, 6) : '';
}

// Target settings: courses the student picked to retake (Choose my path), courses the
// suggested routes must not use, and an optional credit limit.
export const emptyRouteOptions = { picked: [], skip: [], maxCredits: null };

export function readRouteOptions() {
  const saved = readStored(storageKeys.routeOptions);
  if (!isRecord(saved)) return { ...emptyRouteOptions };
  const keys = (list) => (Array.isArray(list) ? [...new Set(list.filter((key) => typeof key === 'string').map(courseKey))] : []);
  const limit = Number(saved.maxCredits);
  return { picked: keys(saved.picked), skip: keys(saved.skip), maxCredits: saved.maxCredits != null && Number.isFinite(limit) && limit > 0 && limit <= 40 ? limit : null };
}
