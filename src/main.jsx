import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { schools } from './catalog.js';
import { minorGroupsFor } from './minors.js';
import { semesters, getDegree, getMinor, describeDegree } from './resolve.js';
import { makeIdentify, toggleCheck } from './progress.js';
import { readSavedPlan, readSavedChecks, readSession, writeSession } from './storage.js';
import PlannerResults from './PlannerResults.jsx';
import './styles.css';

const yearNow = new Date().getFullYear();
const years = Array.from({ length: yearNow - 1992 }, (_, index) => yearNow - index);
const sourceUrl = 'https://iub.ac.bd/about/iub-at-a-glance';
const emptyChecks = [];

function App() {
  const [plan, setPlan] = useState(readSavedPlan);
  const [courseChecks, setCourseChecks] = useState(readSavedChecks);
  const [submitted, setSubmitted] = useState(() => readSession('creditmap:plan-open') === true);
  const [editing, setEditing] = useState(() => readSession('creditmap:plan-open') !== true);
  const resultsRef = useRef(null);
  const school = schools.find(({ id }) => id === plan.school);
  const program = school?.programs.find(({ id }) => id === plan.major);
  const minorGroups = minorGroupsFor(program?.id);
  const listedMinor = minorGroups.flatMap(({ minors }) => minors).find(({ id }) => id === plan.minor);
  const isOtherMinor = Boolean(program) && plan.minor === 'other';
  const otherMinorName = plan.otherMinor.trim();
  const minor = isOtherMinor ? (otherMinorName ? { name: otherMinorName } : null) : listedMinor;
  const complete = Boolean(program && plan.semester && plan.year);
  const ready = submitted && complete;
  const planKey = `${plan.school}:${plan.major}:${plan.year}:${plan.semester}`;

  const degree = useMemo(() => (complete ? getDegree(program, plan.year, plan.semester) : null), [complete, program, plan.year, plan.semester]);
  // The minor record depends only on the minor's identity and these plan fields.
  const minorCurriculum = useMemo(() => (complete ? getMinor(minor, program, plan) : null),
    [complete, minor?.id, minor?.name, program, plan.school, plan.semester, plan.year]);
  const identify = useMemo(() => makeIdentify([degree, minorCurriculum]), [degree, minorCurriculum]);

  useEffect(() => writeSession('creditmap:plan', plan), [plan]);
  useEffect(() => writeSession('creditmap:course-checks', courseChecks), [courseChecks]);
  useEffect(() => writeSession('creditmap:plan-open', submitted), [submitted]);

  // After the first lookup, the checklist follows the form as it changes.
  function changePlan(field, value) {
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
    setCourseChecks((previous) => ({ ...previous, [planKey]: toggleCheck(previous[planKey] ?? emptyChecks, key, identify) }));
  }

  function clearChecks() {
    setCourseChecks((previous) => {
      const next = { ...previous };
      delete next[planKey];
      return next;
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
        <div className={ready ? 'intro intro-compact' : 'intro'}>
          <h1>Course planner</h1>
          <p>Tick the courses you’ve finished and see what’s left for your IUB degree.</p>
        </div>

        <div className="workspace">
          <aside className={ready && !editing ? 'panel setup-panel setup-collapsed' : 'panel setup-panel'} aria-labelledby="setup-title">
            <div className="setup-heading">
              <h2 id="setup-title">Your plan</h2>
              {ready && <button type="button" className="edit-plan" aria-controls="plan-form" aria-expanded={editing} onClick={() => setEditing(!editing)}>
                {editing ? 'Hide' : 'Edit'}
              </button>}
            </div>
            <p className="collapsed-details">{ready && `${program.shortName} · ${plan.semester} ${plan.year}${minor ? ` · ${minor.name} minor` : ''}`}</p>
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
                <select id="major" value={plan.major} title={program?.shortName} required disabled={!school} onChange={(event) => changePlan('major', event.target.value)}>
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
                <select id="minor" value={isOtherMinor ? 'other' : listedMinor?.id ?? ''} title={minor?.name} disabled={!program} onChange={(event) => changePlan('minor', event.target.value)}>
                  <option value="">No minor</option>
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
                      maxLength={100} placeholder="As shown in iRAS" required pattern=".*\S.*"/>
                  </div>
                )}
              </div>
              <button className={ready ? 'button button-done' : 'button'} type="submit">{ready ? 'Done' : 'Show my checklist'}</button>
            </form>
          </aside>

          <section className="panel results-panel" aria-labelledby="results-title" tabIndex={-1} ref={resultsRef}>
            {ready ? <PlannerResults
              key={`${planKey}:${plan.minor}`}
              program={program}
              term={`${plan.semester} ${plan.year}`}
              edition={describeDegree(program, plan.year, plan.semester, degree)}
              minor={minor}
              degree={degree}
              minorCurriculum={minorCurriculum}
              checked={courseChecks[planKey] ?? emptyChecks}
              toggleCourse={toggleCourse}
              clearChecks={clearChecks}
            /> : (
              <div className="results-empty">
                <h2 id="results-title">{submitted ? 'Finish your plan' : 'How it works'}</h2>
                {submitted ? <p>Choose your major and admission term to see the checklist again.</p> : (
                  <ol className="steps">
                    <li><strong>Pick your major</strong> and the semester you were admitted.</li>
                    <li><strong>Add your minor</strong> if you have declared one.</li>
                    <li><strong>Tick finished courses</strong> to see the credits you have left.</li>
                  </ol>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
      <footer className="container site-footer">
        <p>CreditMap is an independent planner for IUB students. Your choices stay in this browser tab only.</p>
        <a href={sourceUrl} target="_blank" rel="noreferrer">Official IUB sources</a>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>);
