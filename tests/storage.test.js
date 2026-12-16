import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  readSavedPlan, readSavedChecks, readMyCourses, readPlanned, readPlanOpen, writeSession, writeLocal, removeLocal, emptyPlan, storageKeys,
} from '../src/storage.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

const blocked = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('blocked'); },
  removeItem() { throw new Error('blocked'); },
};

beforeEach(() => {
  globalThis.sessionStorage = memoryStorage();
  globalThis.localStorage = memoryStorage();
});

test('an empty browser gives an empty plan and no courses', () => {
  assert.deepEqual(readSavedPlan(), emptyPlan);
  assert.deepEqual(readSavedChecks(), {});
  assert.deepEqual(readMyCourses(), {});
  assert.deepEqual(readPlanned(), {});
  assert.equal(readPlanOpen(), false);
});

test('a saved plan keeps only string fields, preferring the device copy', () => {
  globalThis.sessionStorage = memoryStorage({
    [storageKeys.plan]: JSON.stringify({ school: 'sbe', major: 'mis' }),
  });
  assert.deepEqual(readSavedPlan(), { ...emptyPlan, school: 'sbe', major: 'mis' });
  globalThis.localStorage = memoryStorage({
    [storageKeys.plan]: JSON.stringify({ school: 'sets', major: 'csc', otherMinor: null, year: 2021, extra: 'x' }),
  });
  assert.deepEqual(readSavedPlan(), { ...emptyPlan, school: 'sets', major: 'csc' });
});

test('malformed plan values fall back to an empty plan', () => {
  for (const raw of ['not json', '"text"', '[1,2]', 'null', '42']) {
    globalThis.localStorage = memoryStorage({ [storageKeys.plan]: raw });
    assert.deepEqual(readSavedPlan(), emptyPlan, raw);
  }
});

test('legacy session ticks are normalized and malformed entries dropped', () => {
  globalThis.sessionStorage = memoryStorage({
    [storageKeys.legacyChecks]: JSON.stringify({
      'sets:csc:2021:Autumn': ['ENV 206', 'env206', 'ENG101', 5, null],
      'bad:plan': 'ENG101',
      'other:plan': { a: 1 },
    }),
  });
  assert.deepEqual(readSavedChecks(), { 'sets:csc:2021:Autumn': ['ENV206', 'ENG101'] });
});

test('old per-plan ticks move into one course record, across majors', () => {
  globalThis.sessionStorage = memoryStorage({
    [storageKeys.legacyChecks]: JSON.stringify({
      'sets:cse:2021:Autumn': ['ENG101', 'CSE 203'],
      'sbe:mis:2021:Autumn': ['ENG101', 'MIS 442'],
    }),
  });
  assert.deepEqual(Object.keys(readMyCourses()).sort(), ['CSE203', 'ENG101', 'MIS442']);
  // Once the device record exists, the old ticks are not merged again.
  globalThis.localStorage = memoryStorage({ [storageKeys.courses]: '{}' });
  assert.deepEqual(readMyCourses(), {});
});

test('saved courses keep valid fields only', () => {
  globalThis.localStorage = memoryStorage({
    [storageKeys.courses]: JSON.stringify({
      ENG101: { code: 'ENG 101', title: 'English Listening and Speaking Skills', credits: 3, grade: 'A-' },
      CSE203: { code: 'CSE 203', credits: 99, grade: 'Z+' },
      BAD1: 'text',
      BAD2: { title: 'no code' },
      LAB: { code: 'CSE 203L', credits: 1, grade: 'W' },
    }),
  });
  assert.deepEqual(readMyCourses(), {
    ENG101: { code: 'ENG 101', title: 'English Listening and Speaking Skills', credits: 3, grade: 'A-' },
    CSE203: { code: 'CSE 203' },
    LAB: { code: 'CSE 203L', credits: 1, grade: 'W' },
  });
});

test('blocked storage does not throw', () => {
  globalThis.sessionStorage = blocked;
  globalThis.localStorage = blocked;
  assert.deepEqual(readSavedPlan(), emptyPlan);
  assert.deepEqual(readSavedChecks(), {});
  assert.deepEqual(readMyCourses(), {});
  assert.doesNotThrow(() => writeSession(storageKeys.plan, emptyPlan));
  assert.doesNotThrow(() => writeLocal(storageKeys.courses, {}));
  assert.doesNotThrow(() => removeLocal(Object.values(storageKeys)));
});

test('clearing removes every saved key', () => {
  writeLocal(storageKeys.courses, { ENG101: { code: 'ENG 101', grade: 'A' } });
  writeLocal(storageKeys.plan, { school: 'sets' });
  removeLocal(Object.values(storageKeys));
  assert.deepEqual(readMyCourses(), {});
  assert.deepEqual(readSavedPlan(), emptyPlan);
});

test('readRouteOptions: keeps valid skipped courses and a sensible credit limit', async () => {
  const { readRouteOptions, storageKeys } = await import('../src/storage.js');
  globalThis.localStorage.setItem(storageKeys.routeOptions, JSON.stringify({ skip: ['PHY 101', 'PHY101', 7, 'mat104'], maxCredits: 15 }));
  assert.deepEqual(readRouteOptions(), { skip: ['PHY101', 'MAT104'], maxCredits: 15 });
  globalThis.localStorage.setItem(storageKeys.routeOptions, JSON.stringify({ skip: 'x', maxCredits: 500 }));
  assert.deepEqual(readRouteOptions(), { skip: [], maxCredits: null });
  globalThis.localStorage.setItem(storageKeys.routeOptions, '{broken');
  assert.deepEqual(readRouteOptions(), { skip: [], maxCredits: null });
});
