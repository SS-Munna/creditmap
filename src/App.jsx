import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { schools } from './catalog.js';
import { minorGroupsFor } from './minors.js';
import { semesters, getDegree, getMinor, describeDegree } from './resolve.js';
import { makeIdentify, planProgress, leftToDo } from './progress.js';
import { summarize, formatGpa, isUnfinished } from './cgpa.js';
import {
  storageKeys, emptyPlan, readSavedPlan, readPlanOpen, readMyCourses, readPlanned, readNumber, readRouteOptions, emptyRouteOptions, writeStored, removeStored,
} from './storage.js';
import PlannerResults from './PlannerResults.jsx';
import CgpaPage from './CgpaPage.jsx';
import Report, { reportFileName } from './Report.jsx';
import PixelBuddy, { cheer } from './PixelBuddy.jsx';

const yearNow = new Date().getFullYear();
const years = Array.from({ length: yearNow - 1992 }, (_, index) => yearNow - index);
const sourceUrl = 'https://iub.ac.bd/about/iub-at-a-glance';

const pageFromHash = () => (globalThis.location?.hash.startsWith('#/cgpa') ? 'cgpa' : 'planner');

// The whole app. main.jsx mounts it; tests render it on the server for every program.
export default function App({ initialView }) {
  const [page, setPage] = useState(pageFromHash);
  const [plan, setPlan] = useState(readSavedPlan);
  const [myCourses, setMyCourses] = useState(readMyCourses);
  const [planned, setPlanned] = useState(readPlanned);
  const [iras, setIras] = useState(() => readNumber(storageKeys.iras));
  const [target, setTarget] = useState(() => readNumber(storageKeys.target));
  const [routeOptions, setRouteOptions] = useState(readRouteOptions);
  const [justCleared, setJustCleared] = useState(false);
  const [submitted, setSubmitted] = useState(readPlanOpen);
  const [editing, setEditing] = useState(() => !readPlanOpen());
  const resultsRef = useRef(null);
  const mainRef = useRef(null);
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
  // Failed, withdrawn or incomplete courses stay on record for the CGPA but aren't done.
  const checked = useMemo(() => Object.keys(myCourses).filter((key) => !isUnfinished(myCourses[key].grade)), [myCourses]);

  // Titles and credits for course codes, from the selected checklists.
  const courseIndex = useMemo(() => {
    const index = new Map();
    for (const record of [degree, minorCurriculum]) {
      for (const group of record?.groups ?? []) {
        for (const course of group.courses) {
          const key = identify(course.code);
          if (!index.has(key)) index.set(key, { code: course.code, title: course.title, credits: course.credits });
        }
      }
    }
    return index;
  }, [degree, minorCurriculum, identify]);

  // What's left in the selected plan, offered on the CGPA page for next semester, and
  // the credits left before graduating (for a target by graduation). A minor that IUB's
  // degree total doesn't include still has to be taken, so its credits are added.
  const { leftOptions, creditsToGraduate, sections } = useMemo(() => {
    if (!ready) return { leftOptions: [], creditsToGraduate: null, sections: null };
    const progress = planProgress(degree, minorCurriculum, checked);
    const [degreeSection, minorSection] = progress.sections;
    return {
      leftOptions: [
        ...leftToDo(degreeSection).items.map((item) => ({ ...item, section: 'Degree' })),
        ...(minor ? leftToDo(minorSection).items.map((item) => ({ ...item, section: 'Minor' })) : []),
      ],
      creditsToGraduate: degreeSection.hasTarget
        ? degreeSection.remaining.min + (minor && !degreeSection.minorShare && minorSection.hasTarget ? minorSection.remaining.min : 0)
        : null,
      sections: progress.sections,
    };
  }, [ready, degree, minorCurriculum, checked, minor]);

  const cgpa = useMemo(() => summarize(Object.entries(myCourses).map(([key, entry]) => ({
    key, grade: entry.grade, credits: entry.credits ?? courseIndex.get(identify(key))?.credits ?? 3,
  }))), [myCourses, courseIndex, identify]);

  useEffect(() => writeStored(storageKeys.plan, plan), [plan]);
  useEffect(() => writeStored(storageKeys.courses, myCourses), [myCourses]);
  useEffect(() => writeStored(storageKeys.planned, planned), [planned]);
  useEffect(() => writeStored(storageKeys.planOpen, submitted), [submitted]);
  useEffect(() => writeStored(storageKeys.iras, iras), [iras]);
  useEffect(() => writeStored(storageKeys.target, target), [target]);
  useEffect(() => writeStored(storageKeys.routeOptions, routeOptions), [routeOptions]);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    document.title = page === 'cgpa' ? 'CGPA calculator · CreditMap' : 'CreditMap · IUB Course Planner';
  }, [page]);

  // After the first lookup, the checklist follows the form as it changes.
  // Opens the plan form (it can be closed or scrolled away) with the minor field focused.
  function chooseMinor() {
    flushSync(() => setEditing(true));
    const field = document.getElementById('minor');
    field?.scrollIntoView({ block: 'center' });
    field?.focus({ preventScroll: true });
  }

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

  // One course record for every plan, so courses survive a change of major.
  function toggleCourse(course) {
    const existing = Object.keys(myCourses).find((key) => identify(key) === course.key);
    if (existing && isUnfinished(myCourses[existing].grade)) {
      // Ticking a failed or withdrawn course means it has now been passed.
      const entry = myCourses[existing];
      if (!window.confirm(`Mark ${course.code} as finished? Its ${entry.grade} will be cleared; add the new grade on the CGPA page.`)) return;
      setMyCourses((previous) => ({ ...previous, [existing]: { ...previous[existing], grade: undefined } }));
    } else if (existing) {
      const entry = myCourses[existing];
      if (entry.grade && !window.confirm(`Remove ${course.code} and its grade (${entry.grade})?`)) return;
      setMyCourses((previous) => {
        const next = { ...previous };
        delete next[existing];
        return next;
      });
    } else {
      setMyCourses((previous) => ({ ...previous, [course.key]: { code: course.code, title: course.title, credits: course.credits } }));
      cheer();
    }
  }

  function removeCourse(key) {
    const entry = myCourses[key];
    if (entry?.grade && !window.confirm(`Remove ${entry.code} and its grade (${entry.grade})? It will no longer count in your CGPA.`)) return;
    setMyCourses((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function clearEverything() {
    if (!window.confirm('Clear your plan, courses and grades? This can’t be undone.')) return;
    removeStored(Object.values(storageKeys));
    setPlan({ ...emptyPlan });
    setSubmitted(false);
    setEditing(true);
    setMyCourses({});
    setPlanned({});
    setIras('');
    setTarget('');
    setRouteOptions({ ...emptyRouteOptions });
    setJustCleared(true);
    setTimeout(() => setJustCleared(false), 2500);
  }

  // The browser's print dialog saves the report as a PDF ("Save as PDF"); the page
  // title becomes the suggested file name.
  function printReport() {
    const title = document.title;
    document.title = reportFileName();
    const restore = () => { document.title = title; };
    addEventListener('afterprint', restore, { once: true });
    window.print();
  }

  function skipToMain(event) {
    event.preventDefault();
    mainRef.current?.focus();
  }

  const hasData = Object.keys(myCourses).length > 0 || Object.keys(planned).length > 0 || submitted || Boolean(plan.school) || Boolean(iras) || Boolean(target);

  const navItem = (id, href, label) => (
    <a href={href} className="site-nav-link" aria-current={page === id ? 'page' : undefined}>{label}</a>
  );

  return (
    <>
      <a className="skip-link" href="#main" onClick={skipToMain}>Skip to content</a>
      <header className="site-header">
        <div className="container header-layout">
          <a className="brand" href="#/" aria-label="CreditMap home">
            <PixelBuddy/>
            <span className="brand-name">Credit<span>Map</span></span>
          </a>
          <nav className="site-nav" aria-label="Main">
            {navItem('planner', '#/', 'Courses')}
            {navItem('cgpa', '#/cgpa', <>CGPA{cgpa.cgpa !== null && <span className="nav-badge">{formatGpa(cgpa.cgpa)}</span>}</>)}
          </nav>
          <a className="header-source" href={sourceUrl} target="_blank" rel="noreferrer">IUB <span aria-hidden="true">↗</span></a>
          <span className="clear-slot" role="status">
            {justCleared ? <span className="cleared-note">Cleared ✓</span>
              : hasData && <button type="button" className="clear-button" onClick={clearEverything} aria-label="Clear data" title="Clear data now. It is also cleared when you close this tab.">
                <svg className="clear-icon" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>
                <span className="clear-label">Clear data</span>
              </button>}
          </span>
        </div>
      </header>

      <main className="container" id="main" tabIndex={-1} ref={mainRef}>
        {page === 'cgpa' ? (
          <CgpaPage
            myCourses={myCourses}
            setMyCourses={setMyCourses}
            planned={planned}
            setPlanned={setPlanned}
            iras={iras}
            setIras={setIras}
            target={target}
            setTarget={setTarget}
            courseIndex={courseIndex}
            identify={identify}
            leftOptions={leftOptions}
            creditsToGraduate={creditsToGraduate}
            routeOptions={routeOptions}
            setRouteOptions={setRouteOptions}
            planLabel={ready ? `${program.shortName} · ${plan.semester} ${plan.year}` : ''}
            clearEverything={clearEverything}
            printReport={printReport}
            initialPath={initialView}
          />
        ) : <>
          {!ready && <div className="intro">
            <p className="eyebrow">For IUB undergraduates</p>
            <h1>See exactly what’s left for your degree.</h1>
            <p>Pick your program, tick the courses you’ve passed, and CreditMap lists every course and credit you still need. Then add grades to see your CGPA and plan for a target.</p>
          </div>}

          <div className={ready ? 'workspace workspace-results' : 'workspace'}>
            {(!ready || editing) && <aside className="panel setup-panel" aria-labelledby="setup-title">
              <div className="setup-heading">
                <h2 id="setup-title">{ready ? 'Change your plan' : 'Your plan'}</h2>
              </div>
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
                {ready && <p className="form-hint">Changed major? Your ticked courses stay. Ones that match the new major are ticked there too.</p>}
              </form>
            </aside>}

            <section className="panel results-panel" aria-labelledby="results-title" tabIndex={-1} ref={resultsRef}>
              {ready ? <PlannerResults
                key={`${planKey}:${plan.minor}`}
                program={program}
                term={`${plan.semester} ${plan.year}`}
                edition={describeDegree(program, plan.year, plan.semester, degree)}
                minor={minor}
                degree={degree}
                minorCurriculum={minorCurriculum}
                checked={checked}
                myCourses={myCourses}
                toggleCourse={toggleCourse}
                removeCourse={removeCourse}
                cgpa={cgpa}
                printReport={printReport}
                changePlan={editing ? null : () => setEditing(true)}
                chooseMinor={chooseMinor}
                initialView={initialView}
              /> : (
                <div className="results-empty">
                  <h2 id="results-title">{submitted ? 'Finish your plan' : 'How it works'}</h2>
                  {submitted ? <p>Choose your major and admission term to see the checklist again.</p> : (
                    <ol className="steps">
                      <li><span className="step-number">1</span><strong>Choose your program</strong><span>Major, minor and the semester you joined IUB.</span></li>
                      <li><span className="step-number">2</span><strong>Tick what you’ve passed</strong><span>“What’s left” then shows every course you still need.</span></li>
                      <li><span className="step-number">3</span><strong>Add grades, plan your CGPA</strong><span>See your CGPA and the grades you need for a target.</span></li>
                    </ol>
                  )}
                </div>
              )}
            </section>
          </div>
        </>}
      </main>
      <footer className="container site-footer">
        <p>CreditMap is an independent planner for IUB students. Your courses and grades stay in this browser tab and are cleared when you close it. Nothing is uploaded.</p>
        <a href={sourceUrl} target="_blank" rel="noreferrer">Official IUB sources</a>
      </footer>
      {hasData && <Report
        program={ready ? program : null}
        term={`${plan.semester} ${plan.year}`}
        edition={ready ? describeDegree(program, plan.year, plan.semester, degree) : ''}
        minor={ready ? minor : null}
        sections={sections}
        myCourses={myCourses}
        planned={planned}
        courseIndex={courseIndex}
        identify={identify}
        target={target}
        iras={iras}
      />}
    </>
  );
}
