// Safety net for the screens: renders the whole app on the server for every program,
// every distinct catalog edition and every minor, with sample courses and grades ticked.
// A render fails on a crash, on any React warning (duplicate keys and the like) and on
// broken text such as "NaN" or "undefined". JSX goes through Vite with the project's own
// config, so it compiles exactly as it does in the app.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { format } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { schools } from '../src/catalog.js';
import { minorGroupsFor } from '../src/minors.js';
import { semesters, getDegree, getMinor, describeDegree } from '../src/resolve.js';
import { courseKey } from '../src/progress.js';
import { storageKeys } from '../src/storage.js';

const grades = ['A', 'B+', 'C', '', 'F', 'A-', 'W', 'D', 'B'];
const brokenText = ['NaN', 'undefined', 'Infinity', '[object Object]'];
// What each screen must show, so a screen that quietly stops rendering also fails.
const report = /aria-label="Printable report"/;
const checklist = [/id="results-title"/, report];
const cgpaPage = [/Reach a target/, report];

let server;
let App;

before(async () => {
  server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  ({ default: App } = await server.ssrLoadModule('/src/App.jsx'));
});

after(() => server?.close());

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

// Every admission term the plan form offers.
function intakes() {
  const list = [];
  for (let year = new Date().getFullYear(); year >= 1993; year -= 1) {
    for (const semester of semesters) list.push({ year: String(year), semester });
  }
  return list;
}

const fingerprint = (label, record) => `${label}|${(record?.groups ?? []).map(({ id, courses }) => `${id}:${courses.length}`).join(',')}`;

// One case per distinct degree checklist, and one per distinct minor checklist, of a program.
function casesFor(school, program) {
  const degrees = new Map();
  const minors = new Map();
  const offered = minorGroupsFor(program.id).flatMap((group) => group.minors);
  for (const intake of intakes()) {
    const degree = getDegree(program, intake.year, intake.semester);
    const degreeKey = fingerprint(describeDegree(program, intake.year, intake.semester, degree), degree);
    if (!degrees.has(degreeKey)) degrees.set(degreeKey, { ...intake, degree });
    for (const minor of offered) {
      const record = getMinor(minor, program, { school: school.id, ...intake });
      const minorKey = `${minor.id}|${fingerprint(record?.label ?? record?.title ?? '', record)}`;
      if (!minors.has(minorKey)) minors.set(minorKey, { ...intake, degree, minor, record });
    }
  }
  return { degrees: [...degrees.values()], minors: [...minors.values()] };
}

// Ticks every other listed course with a spread of grades (including F, W and none),
// adds a course from outside the program, a next-semester plan with a retake, a target
// and an iRAS figure.
function sampleData(records) {
  const courses = {};
  let index = 0;
  for (const record of records) {
    for (const group of record?.groups ?? []) {
      group.courses.forEach((course, position) => {
        if (position % 2) return;
        const grade = grades[index++ % grades.length];
        courses[courseKey(course.code)] = { code: course.code, title: course.title, credits: course.credits, ...(grade ? { grade } : {}) };
      });
    }
  }
  courses.XYZ101 = { code: 'XYZ 101', title: 'A course from another school', credits: 3, grade: 'B' };
  const planned = {};
  const failed = Object.entries(courses).find(([, entry]) => entry.grade === 'F');
  if (failed) planned[failed[0]] = { ...failed[1], grade: 'B+' };
  const untaken = records[0]?.groups.flatMap((group) => group.courses).find((course) => !courses[courseKey(course.code)]);
  if (untaken) planned[courseKey(untaken.code)] = { code: untaken.code, title: untaken.title, credits: untaken.credits, grade: 'A' };
  return { courses, planned };
}

function storageFor({ school = '', program, intake = {}, minor, otherMinor = '', courses = {}, planned = {}, picked = [], target = '3.50', extras = true }) {
  const plan = { school, major: program?.id ?? '', minor: minor ?? '', otherMinor, semester: intake.semester ?? '', year: intake.year ?? '' };
  const values = {
    [storageKeys.plan]: plan,
    [storageKeys.planOpen]: Boolean(program),
    [storageKeys.courses]: courses,
    [storageKeys.planned]: planned,
    ...(extras ? { [storageKeys.target]: target, [storageKeys.iras]: '3.10', [storageKeys.routeOptions]: { picked, skip: [], maxCredits: null } } : {}),
  };
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, JSON.stringify(value)]));
}

// Renders the app as a browser tab with this saved data would, and lists what went wrong.
function render(label, { hash = '#/', storage = {}, initialView, expect = [] } = {}) {
  globalThis.sessionStorage = memoryStorage(storage);
  globalThis.localStorage = memoryStorage();
  globalThis.location = { hash };
  const problems = [];
  const logged = [];
  const original = { error: console.error, warn: console.warn };
  console.error = (...args) => logged.push(format(...args));
  console.warn = (...args) => logged.push(format(...args));
  let html = '';
  try {
    html = renderToString(createElement(App, { initialView }));
  } catch (error) {
    if (error instanceof Error) server.ssrFixStacktrace(error);
    problems.push(`${label}: crashed: ${error.stack ?? error}`);
  } finally {
    Object.assign(console, original);
  }
  if (html) for (const pattern of expect) if (!pattern.test(html)) problems.push(`${label}: missing ${pattern}`);
  for (const message of logged) problems.push(`${label}: React warning: ${message.split('\n')[0]}`);
  const text = html.replace(/<[^>]*>/g, ' ');
  for (const word of brokenText) {
    if (text.includes(word)) problems.push(`${label}: shows “${word}”: …${text.slice(Math.max(0, text.indexOf(word) - 80), text.indexOf(word) + 40).replace(/\s+/g, ' ')}…`);
    if (html.includes(`="${word}"`)) problems.push(`${label}: an attribute is “${word}”`);
  }
  return { html, problems };
}

function check(problems) {
  assert.equal(problems.length, 0, `\n${problems.slice(0, 12).join('\n\n')}${problems.length > 12 ? `\n\n…and ${problems.length - 12} more` : ''}`);
}

test('the report names a planned retake that was typed in by code only', () => {
  const school = schools.find(({ programs }) => programs.some(({ id }) => id === 'csc'));
  const storage = storageFor({
    school: school.id, program: school.programs.find(({ id }) => id === 'csc'), intake: { semester: 'Autumn', year: '2021' },
    courses: { CSC204: { code: 'CSC 204', credits: 3, grade: 'D+' } }, planned: { CSC204: { code: 'CSC 204', credits: 3, grade: 'A', auto: true } },
  });
  check(render('retake typed by code', { hash: '#/cgpa', storage, expect: [/<td>Digital Logic Design<span class="rp-retake">/] }).problems);
});

test('the welcome page and a CGPA page without a plan render cleanly', () => {
  const problems = [];
  problems.push(...render('welcome, nothing saved', { expect: [/Show my checklist/] }).problems);
  const { courses, planned } = sampleData([getDegree(schools[0].programs[0], '2024', 'Autumn')]);
  const noPlan = storageFor({ courses, planned });
  problems.push(...render('CGPA page, no plan', { hash: '#/cgpa', storage: noPlan, expect: cgpaPage }).problems);
  problems.push(...render('Courses page, no plan', { storage: noPlan, expect: [/Your plan/, report] }).problems);
  check(problems);
});

for (const school of schools) {
  for (const program of school.programs) {
    test(`${program.shortName}: every catalog edition and minor renders cleanly`, () => {
      const problems = [];
      const { degrees, minors } = casesFor(school, program);
      const base = { school: school.id, program };

      for (const { degree, ...intake } of degrees) {
        const where = `${program.shortName} ${intake.semester} ${intake.year}`;
        problems.push(...render(`${where}, nothing ticked`, { storage: storageFor({ ...base, intake, extras: false }), expect: checklist }).problems);

        const sample = storageFor({ ...base, intake, ...sampleData([degree]) });
        problems.push(...render(`${where}, What’s left`, { storage: sample, expect: checklist }).problems);
        problems.push(...render(`${where}, Degree tab`, { storage: sample, initialView: 'degree', expect: checklist }).problems);
        problems.push(...render(`${where}, Sources tab`, { storage: sample, initialView: 'records', expect: [...checklist, /Sources and missing records/] }).problems);
        problems.push(...render(`${where}, CGPA page`, { hash: '#/cgpa', storage: sample, expect: cgpaPage }).problems);

        // Each way to a target: a few picks, picks that reach it, suggested paths, by graduation.
        const data = sampleData([degree]);
        const low = Object.keys(data.courses).filter((key) => ['C', 'D', 'F'].includes(data.courses[key].grade));
        const ways = [
          ['one retake picked', 'choose', { picked: low.slice(0, 1), target: '3.95' }, low.length > 3 ? /Not enough yet|Pick your courses/ : /What you need/],
          ['every low grade picked', 'choose', { picked: low, target: '3.00' }, /Get these grades to reach 3\.00|You’re already at|What you need/],
          ['suggested paths', 'suggest', {}, /Ways to reach 3\.50/],
          ['by graduation', 'graduation', {}, /graduation-panel/],
          ['your grades', 'grades', {}, /class="grade-table"[\s\S]*(Retake to A:|An A adds) \+\d\.\d\d[\s\S]*class="live-bar"/],
        ];
        for (const [name, initialView, options, shows] of ways) {
          problems.push(...render(`${where}, CGPA page, ${name}`, {
            hash: '#/cgpa', storage: storageFor({ ...base, intake, ...data, ...options }), initialView, expect: [...cgpaPage, shows],
          }).problems);
        }
      }

      for (const { degree, minor, record, ...intake } of minors) {
        const where = `${program.shortName} ${intake.semester} ${intake.year} + ${minor.name} minor`;
        const sample = storageFor({ ...base, intake, minor: minor.id, ...sampleData([degree, record]) });
        problems.push(...render(`${where}, What’s left`, { storage: sample, expect: checklist }).problems);
        problems.push(...render(`${where}, Minor tab`, { storage: sample, initialView: 'minor', expect: checklist }).problems);
      }

      const latest = intakes()[0];
      const other = storageFor({ ...base, intake: latest, minor: 'other', otherMinor: 'Photography', ...sampleData([degrees[0].degree]) });
      problems.push(...render(`${program.shortName} + a minor typed by the student`, { storage: other, expect: [...checklist, /Photography/] }).problems);
      check(problems);
    });
  }
}
