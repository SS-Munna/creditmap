import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  readSavedPlan, readSavedChecks, readMyCourses, readPlanned, readPlanOpen, writeStored, removeStored, moveDeviceData, readRouteOptions, emptyPlan, storageKeys,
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

test('a saved plan keeps only string fields', () => {
  globalThis.sessionStorage = memoryStorage({
    [storageKeys.plan]: JSON.stringify({ school: 'sets', major: 'csc', otherMinor: null, year: 2021, extra: 'x' }),
  });
  assert.deepEqual(readSavedPlan(), { ...emptyPlan, school: 'sets', major: 'csc' });
});

test('data is kept for the tab only: nothing is read from or written to the device', () => {
  globalThis.localStorage = memoryStorage({ [storageKeys.plan]: JSON.stringify({ school: 'sbe' }) });
  assert.deepEqual(readSavedPlan(), emptyPlan);
  writeStored(storageKeys.courses, { ENG101: { code: 'ENG 101' } });
  assert.equal(globalThis.localStorage.getItem(storageKeys.courses), null);
  assert.deepEqual(Object.keys(readMyCourses()), ['ENG101']);
});

test('moveDeviceData: an older device copy moves into the tab once and leaves the device', () => {
  globalThis.localStorage = memoryStorage({
    [storageKeys.courses]: JSON.stringify({ PHY101: { code: 'PHY 101', grade: 'F' } }),
    [storageKeys.plan]: JSON.stringify({ school: 'sets' }),
    'unrelated:key': 'kept',
  });
  globalThis.sessionStorage = memoryStorage({ [storageKeys.plan]: JSON.stringify({ school: 'sbe' }) });
  moveDeviceData();
  assert.deepEqual(readMyCourses(), { PHY101: { code: 'PHY 101', grade: 'F' } });
  // The tab's own copy wins over the device copy.
  assert.equal(readSavedPlan().school, 'sbe');
  assert.equal(globalThis.localStorage.getItem(storageKeys.courses), null);
  assert.equal(globalThis.localStorage.getItem(storageKeys.plan), null);
  assert.equal(globalThis.localStorage.getItem('unrelated:key'), 'kept');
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
  // Once the course record exists, the old ticks are not merged again.
  globalThis.sessionStorage.setItem(storageKeys.courses, '{}');
  assert.deepEqual(readMyCourses(), {});
});

test('saved courses keep valid fields only', () => {
  globalThis.sessionStorage = memoryStorage({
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
  assert.doesNotThrow(() => writeStored(storageKeys.courses, {}));
  assert.doesNotThrow(() => removeStored(Object.values(storageKeys)));
  assert.doesNotThrow(() => moveDeviceData());
});

test('clearing removes every saved key', () => {
  writeStored(storageKeys.courses, { ENG101: { code: 'ENG 101', grade: 'A' } });
  writeStored(storageKeys.plan, { school: 'sets' });
  globalThis.localStorage.setItem(storageKeys.iras, '"3.40"');
  removeStored(Object.values(storageKeys));
  assert.equal(globalThis.localStorage.getItem(storageKeys.iras), null);
  assert.deepEqual(readMyCourses(), {});
  assert.deepEqual(readSavedPlan(), emptyPlan);
});

test('readRouteOptions: keeps valid picked and skipped courses and a sensible credit limit', async () => {
  globalThis.sessionStorage.setItem(storageKeys.routeOptions, JSON.stringify({ picked: ['cse 101', null, 'CSE101'], skip: ['PHY 101', 'PHY101', 7, 'mat104'], maxCredits: 15 }));
  assert.deepEqual(readRouteOptions(), { picked: ['CSE101'], skip: ['PHY101', 'MAT104'], maxCredits: 15 });
  globalThis.sessionStorage.setItem(storageKeys.routeOptions, JSON.stringify({ skip: 'x', maxCredits: 500 }));
  assert.deepEqual(readRouteOptions(), { picked: [], skip: [], maxCredits: null });
  globalThis.sessionStorage.setItem(storageKeys.routeOptions, '{broken');
  assert.deepEqual(readRouteOptions(), { picked: [], skip: [], maxCredits: null });
});
