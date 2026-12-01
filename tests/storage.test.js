import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readSavedPlan, readSavedChecks, writeSession, emptyPlan } from '../src/storage.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

beforeEach(() => {
  globalThis.sessionStorage = memoryStorage();
});

test('an empty session gives an empty plan and no checks', () => {
  assert.deepEqual(readSavedPlan(), emptyPlan);
  assert.deepEqual(readSavedChecks(), {});
});

test('a saved plan keeps only string fields', () => {
  globalThis.sessionStorage = memoryStorage({
    'creditmap:plan': JSON.stringify({ school: 'sets', major: 'csc', otherMinor: null, year: 2021, extra: 'x' }),
  });
  assert.deepEqual(readSavedPlan(), { ...emptyPlan, school: 'sets', major: 'csc' });
});

test('malformed plan values fall back to an empty plan', () => {
  for (const raw of ['not json', '"text"', '[1,2]', 'null', '42']) {
    globalThis.sessionStorage = memoryStorage({ 'creditmap:plan': raw });
    assert.deepEqual(readSavedPlan(), emptyPlan, raw);
  }
});

test('saved checks are normalized and malformed entries dropped', () => {
  globalThis.sessionStorage = memoryStorage({
    'creditmap:course-checks': JSON.stringify({
      'sets:csc:2021:Autumn': ['ENV 206', 'env206', 'ENG101', 5, null],
      'bad:plan': 'ENG101',
      'other:plan': { a: 1 },
    }),
  });
  assert.deepEqual(readSavedChecks(), { 'sets:csc:2021:Autumn': ['ENV206', 'ENG101'] });
});

test('blocked storage does not throw', () => {
  globalThis.sessionStorage = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
  };
  assert.deepEqual(readSavedPlan(), emptyPlan);
  assert.deepEqual(readSavedChecks(), {});
  assert.doesNotThrow(() => writeSession('creditmap:plan', emptyPlan));
});
