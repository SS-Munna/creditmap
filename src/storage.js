// Session storage helpers. Saved data can be stale, malformed or blocked, so every
// read is validated and every failure falls back to an empty plan.
import { courseKey } from './progress.js';

export const emptyPlan = { school: '', major: '', minor: '', otherMinor: '', semester: '', year: '' };

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export function readSession(key) {
  try {
    return JSON.parse(globalThis.sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

export function writeSession(key, value) {
  try {
    globalThis.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The planner also works when browser storage is disabled.
  }
}

export function readSavedPlan() {
  const saved = readSession('creditmap:plan');
  if (!isRecord(saved)) return { ...emptyPlan };
  return Object.fromEntries(Object.keys(emptyPlan).map((field) => (
    [field, typeof saved[field] === 'string' ? saved[field] : emptyPlan[field]]
  )));
}

// Stored course codes are normalized to compact upper-case codes ("ENV 206" -> "ENV206").
// Alias resolution happens later against the selected curriculum.
export function readSavedChecks() {
  const saved = readSession('creditmap:course-checks');
  if (!isRecord(saved)) return {};
  return Object.fromEntries(Object.entries(saved)
    .filter(([, entries]) => Array.isArray(entries))
    .map(([key, entries]) => [key, [...new Set(entries.filter((entry) => typeof entry === 'string').map(courseKey))]]));
}
