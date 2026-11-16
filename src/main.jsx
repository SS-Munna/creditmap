import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { schools } from './catalog.js';
import { minorGroupsFor } from './minors.js';
import { cscAutumn2021, cscPublished } from './csc-curriculum.js';
import { environmentMinors } from './environment-curricula.js';
import { otherCurricula } from './other-curricula.js';
import { getAdditionalMinorCurriculum } from './additional-minor-curricula.js';
import { getSupplementalCurriculum } from './supplemental-curricula.js';
import { getLinkedCurriculum } from './linked-curricula.js';
import PlannerResults from './PlannerResults.jsx';
import './styles.css';

const semesters = ['Spring', 'Summer', 'Autumn'];
const yearNow = new Date().getFullYear();
const years = Array.from({ length: yearNow - 1992 }, (_, index) => yearNow - index);
const emptyPlan = { school: '', major: '', minor: '', otherMinor: '', semester: '', year: '' };
const sourceUrl = 'https://iub.ac.bd/about/iub-at-a-glance';
const emptyChecks = [];

function readSession(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeSession(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The planner also works when browser storage is disabled.
  }
}

function termOrder(term) {
  const [year, semester] = term.split('-');
  return Number(year) * semesters.length + semesters.indexOf(semester);
}

function getDegree(program, year, semester) {
  if (program.id === 'csc') return year === '2021' && semester === 'Autumn' ? cscAutumn2021 : cscPublished;

  const term = termOrder(`${year}-${semester}`);
  const edition = program.curricula.find(({ from, to }) => (
    (!from || term >= termOrder(from)) && (!to || term <= termOrder(to))
  ));
  const record = otherCurricula[program.id]?.[edition?.name];
  if (record) return record;

  const termKey = `${year}-${semester}`;
  const supplemental = getSupplementalCurriculum(program.id, termKey) ?? getLinkedCurriculum(program.id, termKey);
  if (supplemental) return supplemental;

  return {
    groups: [],
    note: edition?.summary,
    sources: [{ label: edition ? 'IUB program catalog' : 'IUB program reference', url: edition?.source ?? program.source }],
    missing: [`The department’s approved ${program.shortName} degree checklist for ${semester} ${year}, including required courses, elective credit rules, and any major-specific foundation or project requirements.`],
  };
}

function getMinor(minor, program, plan) {
  if (!minor) return null;
  return environmentMinors[minor.id] ?? getAdditionalMinorCurriculum(minor.id, program.id, plan.school) ?? {
    groups: [],
    note: minor.note,
    sources: minor.source ? [{ label: `${minor.name} · published reference`, url: minor.source }] : [],
    missing: [`The advisor-approved ${minor.name} minor checklist for ${plan.semester} ${plan.year}, with the compulsory courses, elective options, and any substitutions for ${program.shortName} students.`],
  };
}

function App() {
  const [plan, setPlan] = useState(() => ({ ...emptyPlan, ...readSession('creditmap:plan') }));
  const [courseChecks, setCourseChecks] = useState(() => readSession('creditmap:course-checks') ?? {});
  const [submitted, setSubmitted] = useState(() => readSession('creditmap:plan-open') === true);
  const [editing, setEditing] = useState(() => readSession('creditmap:plan-open') !== true);
  const resultsRef = useRef(null);
  const school = schools.find(({ id }) => id === plan.school);
  const program = school?.programs.find(({ id }) => id === plan.major);
  const minorGroups = minorGroupsFor(program?.id);
  const listedMinor = minorGroups.flatMap(({ minors }) => minors).find(({ id }) => id === plan.minor);
  const isOtherMinor = Boolean(program) && plan.minor === 'other';
  const minor = isOtherMinor ? { name: plan.otherMinor.trim() } : listedMinor;
  const ready = submitted && Boolean(program && plan.semester && plan.year);
  const planKey = `${plan.school}:${plan.major}:${plan.year}:${plan.semester}`;

  useEffect(() => writeSession('creditmap:plan', plan), [plan]);
  useEffect(() => writeSession('creditmap:course-checks', courseChecks), [courseChecks]);
  useEffect(() => writeSession('creditmap:plan-open', submitted), [submitted]);

  function changePlan(field, value) {
    setSubmitted(false);
    setPlan((previous) => ({
      ...previous,
      [field]: value,
      ...(field === 'school' ? { major: '' } : {}),
      ...(field === 'school' || field === 'major' ? { minor: '', otherMinor: '' } : {}),
    }));
  }

  function submitPlan(event) {
    event.preventDefault();
    setSubmitted(true);
    setEditing(false);
    requestAnimationFrame(() => {
      resultsRef.current?.focus({ preventScroll: true });
      if (matchMedia('(max-width: 800px)').matches) resultsRef.current?.scrollIntoView({ block: 'start' });
    });
  }

  function toggleCourse(key) {
    setCourseChecks((previous) => {
      const entries = previous[planKey] ?? emptyChecks;
      return {
        ...previous,
        [planKey]: entries.includes(key) ? entries.filter((entry) => entry !== key) : [...entries, key],
      };
    });
  }

  return (
    <>
      <a className="skip-link" href="#planner">Skip to planner</a>
      <header className="site-header">
        <div className="container header-layout">
          <a className="brand" href="./" aria-label="CreditMap home">Credit<span>Map</span></a>
          <a className="header-source" href={sourceUrl} target="_blank" rel="noreferrer">IUB academics <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main className="container" id="planner">
        <div className="intro">
          <h1>Course planner</h1>
          <p>Track completed courses and see what remains for your IUB degree.</p>
        </div>

        <div className="workspace">
          <aside className={ready && !editing ? 'panel setup-panel setup-collapsed' : 'panel setup-panel'} aria-labelledby="setup-title">
            <div className="setup-heading">
              <h2 id="setup-title">Plan details</h2>
              {ready && <button type="button" className="edit-plan" aria-controls="plan-form" aria-expanded={editing} onClick={() => setEditing(!editing)}>
                {editing ? 'Hide' : 'Edit plan'}
              </button>}
            </div>
            <p className="collapsed-details">{ready && `${program.shortName} · ${plan.semester} ${plan.year}`}</p>
            <form id="plan-form" onSubmit={submitPlan}>
              <div className="field">
                <label htmlFor="school">School</label>
                <select id="school" value={plan.school} title={school?.name} required onChange={(event) => changePlan('school', event.target.value)}>
                  <option value="" disabled>Select your school</option>
                  {schools.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </div>

              <div className="field">
                <label htmlFor="major">Major</label>
                <select id="major" value={plan.major} required disabled={!school} onChange={(event) => changePlan('major', event.target.value)}>
                  <option value="" disabled>Select your major</option>
                  {school?.programs.map(({ id, shortName }) => <option key={id} value={id}>{shortName}</option>)}
                </select>
              </div>

              <fieldset className="field term-field">
                <legend>Admission term</legend>
                <div className="term-fields">
                  <select id="semester" aria-label="Admission semester" value={plan.semester} required onChange={(event) => changePlan('semester', event.target.value)}>
                    <option value="" disabled>Semester</option>
                    {semesters.map((semester) => <option key={semester}>{semester}</option>)}
                  </select>
                  <select id="year" aria-label="Admission year" value={plan.year} required onChange={(event) => changePlan('year', event.target.value)}>
                    <option value="" disabled>Year</option>
                    {years.map((year) => <option key={year}>{year}</option>)}
                  </select>
                </div>
              </fieldset>

              <div className="field">
                <label htmlFor="minor">Minor <span>Optional</span></label>
                <select id="minor" value={isOtherMinor ? 'other' : listedMinor?.id ?? ''} disabled={!program} onChange={(event) => changePlan('minor', event.target.value)}>
                  <option value="">No minor selected</option>
                  {minorGroups.map(({ school: group, minors }) => (
                    <optgroup key={group} label={group}>
                      {minors.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                    </optgroup>
                  ))}
                  {program && <option value="other">Other declared minor</option>}
                </select>
                {isOtherMinor && (
                  <div className="other-minor-field">
                    <label htmlFor="other-minor">Minor name</label>
                    <input id="other-minor" value={plan.otherMinor} onChange={(event) => changePlan('otherMinor', event.target.value)}
                      maxLength={100} placeholder="Enter the name shown in iRAS" required pattern=".*\S.*"/>
                  </div>
                )}
              </div>
              <button className="button" type="submit">Check curriculum</button>
              <p className="privacy-note">Selections and checks stay in this browser session.</p>
            </form>
          </aside>

          <section className="panel results-panel" aria-labelledby="results-title" tabIndex={-1} ref={resultsRef}>
            {ready ? <PlannerResults
              key={`${planKey}:${plan.minor}:${plan.otherMinor}`}
              program={program}
              term={`${plan.semester} ${plan.year}`}
              minor={minor}
              degree={getDegree(program, plan.year, plan.semester)}
              minorCurriculum={getMinor(minor, program, plan)}
              checked={courseChecks[planKey] ?? emptyChecks}
              toggleCourse={toggleCourse}
            /> : (
              <div className="results-empty">
                <h2 id="results-title">Your course checklist</h2>
                <p>Choose your major and admission term, then check the curriculum to see available requirements.</p>
              </div>
            )}
          </section>
        </div>
      </main>
      <footer className="container site-footer">
        <p>CreditMap · An independent planner for IUB students</p>
        <a href={sourceUrl} target="_blank" rel="noreferrer">Official IUB sources</a>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>);
