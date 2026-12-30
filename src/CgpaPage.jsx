import { useMemo, useRef, useState } from 'react';
import {
  gradeScale, otherGrades, summarize, combine, gradeFor, gradePoint, standing, formatGpa, cgpaWith,
  findRoutes, retakeOptions, graduationAverage, pathFor, gainFromA,
} from './cgpa.js';
import { courseKey } from './progress.js';
import { formatCode } from './import/rules.js';
import { cheer } from './PixelBuddy.jsx';
import ChoosePath from './ChoosePath.jsx';
import { GainChip, useTweened } from './live.jsx';

const greenBook2026 = 'https://ar.iub.edu.bd/handle/11348/1600';
const greenBook2021 = 'https://ar.iub.edu.bd/handle/11348/539';
const gradingNotice = 'https://iub.ac.bd/document/notification-regarding-grade-reporting-deadline_spring-2026-410bc318-5cda-4044-9a96-ca12f794102a.pdf#page=2';
const policyUpdate = 'https://iub.ac.bd/document/important-academic-policy-updates-a694112b-b8bb-4e85-99f3-d04940b8a8ef.pdf';

const displayCode = (code) => (code.includes(' ') ? code : formatCode(code));
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
// Above this, a route card suggests setting a credit limit (not an IUB rule).
const heavyLoad = 18;
const paths = [
  ['choose', 'Choose my path', 'I pick the courses, you tell me the grades'],
  ['suggest', 'Suggest a path', 'Find the best retakes for me'],
  ['graduation', 'By graduation', 'The average I need from here on'],
];
// Floor, so a CGPA just under a target never shows as the target.
const floorGpa = (value) => (Math.floor(value * 100 + 1e-9) / 100).toFixed(2);

function GradeSelect({ id, value, onChange, label, placeholder = 'Grade' }) {
  return (
    <select id={id} className={value ? 'grade-select' : 'grade-select grade-empty'} aria-label={label} value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {gradeScale.map(([grade, points]) => <option key={grade} value={grade}>{grade} · {points.toFixed(2)}</option>)}
      <optgroup label="Not counted in CGPA">
        {otherGrades.map(([grade, name]) => <option key={grade} value={grade}>{grade} · {name}</option>)}
      </optgroup>
    </select>
  );
}

function CreditsInput({ id, value, onChange, label, guessed }) {
  return (
    <input id={id} type="number" className={guessed ? 'credits-input credits-guessed' : 'credits-input'} aria-label={label} title={guessed ? 'Credits not known; 3 assumed. Change if needed.' : undefined}
      min="0" max="12" step="0.5" inputMode="decimal" value={value} onChange={(event) => {
        const number = Number(event.target.value);
        if (event.target.value === '' || (Number.isFinite(number) && number >= 0 && number <= 12)) onChange(event.target.value === '' ? 0 : number);
      }}/>
  );
}

const signed = (value) => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(2)}`;

// Tap-to-pick letter grades; W, I, P, S, U and Y sit in a small "Other" menu.
// Tapping the chosen grade again clears it.
function GradePicker({ name, value, onChange, label }) {
  const other = otherGrades.some(([grade]) => grade === value) ? value : '';
  return (
    <fieldset className="grade-picker">
      <legend className="visually-hidden">{label}</legend>
      {gradeScale.map(([grade, points]) => (
        <label key={grade} className={grade === 'F' ? 'grade-option grade-fail' : 'grade-option'} title={`${grade} · ${points.toFixed(2)}`}>
          <input type="radio" name={name} value={grade} checked={value === grade}
            onChange={() => onChange(grade)} onClick={() => { if (value === grade) onChange(''); }}/>
          <span>{grade}</span>
        </label>
      ))}
      <select className={other ? 'grade-other has-value' : 'grade-other'} aria-label={`Other grade: ${label}`} value={other} onChange={(event) => onChange(event.target.value)}>
        <option value="">Other</option>
        {otherGrades.map(([grade, title]) => <option key={grade} value={grade}>{grade} · {title}</option>)}
      </select>
    </fieldset>
  );
}

// The CGPA as a ring out of 4.00, with an optional lighter "after next semester"
// arc and a tick at the target.
function HeroRing({ value, after, target, tone }) {
  const share = (gpa) => Math.max(1, Math.min(100, (gpa / 4) * 100));
  return (
    <svg className="hero-ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle className="ring-track" cx="22" cy="22" r="18" pathLength="100"/>
      {after !== null && <circle className="ring-after" cx="22" cy="22" r="18" pathLength="100" strokeDasharray={`${share(after)} 100`} transform="rotate(-90 22 22)"/>}
      {value !== null && <circle className={`ring-fill tone-${tone ?? 'ok'}`} cx="22" cy="22" r="18" pathLength="100" strokeDasharray={`${share(value)} 100`} transform="rotate(-90 22 22)"/>}
      {target !== null && <line className="ring-target" x1="22" y1="0.8" x2="22" y2="7.4" style={{ transform: `rotate(${(target / 4) * 360}deg)`, transformOrigin: '22px 22px' }}/>}
    </svg>
  );
}

function Stat({ label, value, note, tone }) {
  return (
    <div className={`cgpa-stat${tone ? ` tone-${tone}` : ''}`}>
      <span className="cgpa-stat-label">{label}</span>
      <span className="cgpa-stat-value">{value}</span>
      {note && <span className="cgpa-stat-note">{note}</span>}
    </div>
  );
}

function AddCourse({ onAdd, courseIndex, identify }) {
  const [code, setCode] = useState('');
  const [credits, setCredits] = useState(3);
  const [grade, setGrade] = useState('');
  const lookup = (value) => (value.trim() ? courseIndex.get(identify(courseKey(value))) : null);
  const known = lookup(code);

  function changeCode(value) {
    setCode(value);
    const match = lookup(value);
    if (match) setCredits(match.credits);
  }

  function submit(event) {
    event.preventDefault();
    const key = courseKey(code);
    if (!/^[A-Z]{2,4}\d{3}[A-Z]?$/.test(key)) return;
    onAdd(identify(key), {
      code: known?.code ?? formatCode(key),
      ...(known?.title ? { title: known.title } : {}),
      credits,
      ...(grade ? { grade } : {}),
    });
    setCode('');
    setCredits(3);
    setGrade('');
  }

  return (
    <form className="add-course" onSubmit={submit}>
      <div className="field">
        <label htmlFor="add-code">Course code</label>
        <input id="add-code" value={code} onChange={(event) => changeCode(event.target.value)} placeholder="e.g. CSE 203" maxLength={12} required
          pattern="\s*[A-Za-z]{2,4}\s?\d{3}[A-Za-z]?\s*" title="Like CSE 203 or PHY 101L"/>
      </div>
      <div className="field field-small">
        <label htmlFor="add-credits">Credits</label>
        <CreditsInput id="add-credits" value={credits} onChange={setCredits} label="Credits"/>
      </div>
      <div className="field field-small">
        <label htmlFor="add-grade">Grade</label>
        <GradeSelect id="add-grade" value={grade} onChange={setGrade} label="Grade" placeholder="Not yet"/>
      </div>
      <button className="button" type="submit">Add</button>
      {known && <p className="form-hint">{known.code}: {known.title}</p>}
    </form>
  );
}

// ---- Routes ---------------------------------------------------------------

function RouteCard({ route, names, inUse, highlight, onUse, heavy }) {
  const retakes = route.taking.filter(({ retakeOf }) => retakeOf);
  const fresh = route.taking.filter(({ retakeOf }) => !retakeOf);
  const tag = route.retakes === 0 ? 'No retakes' : route.label;
  return (
    <article className={`route-card${highlight ? ' route-highlight' : ''}${inUse ? ' route-in-use' : ''}`} aria-label={`${tag} route`}>
      <header className="route-head">
        <span className="route-tag">{tag}</span>
        {inUse && <span className="route-using">In use ✓</span>}
      </header>
      <p className="route-summary">
        {route.anyPass ? <>Any passing grade works</> : <>Top grade needed: <strong className="grade-pill">{route.top}</strong></>}
      </p>
      <p className="route-meta">
        {[route.retakes ? plural(route.retakes, 'retake') : '', fresh.length ? plural(fresh.length, 'new course') : ''].filter(Boolean).join(' + ')} · {route.credits} cr
      </p>
      {heavy && <p className="route-warn">{route.credits} credits is a heavy semester. Use Set limits to cap your credits.</p>}
      <ul className="route-grades">
        {[...retakes, ...fresh].map(({ key, retakeOf }) => (
          <li key={key}>
            <span className="route-course">
              <span className="course-code">{names.get(key) ?? key}</span>
              {retakeOf && <span className="retake-tag">retake · was {retakeOf}</span>}
            </span>
            <span className="grade-pill">{route.grades[key]}</span>
          </li>
        ))}
      </ul>
      <footer className="route-foot">
        <span>CGPA after <strong>{formatGpa(route.cgpa)}</strong></span>
        <button type="button" className={inUse ? 'button-secondary' : 'button'} onClick={onUse} disabled={inUse}>{inUse ? 'Using this' : 'Use this route'}</button>
      </footer>
    </article>
  );
}

function RetakeDialog({ dialogRef, options, skip, maxCredits, onChange, gainOf }) {
  const skipped = new Set(skip);
  const toggle = (key) => onChange({ skip: skipped.has(key) ? skip.filter((item) => item !== key) : [...skip, key], maxCredits });
  return (
    <dialog ref={dialogRef} className="retake-dialog" aria-labelledby="retake-title" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <form method="dialog" className="retake-body">
        <header className="retake-head">
          <h2 id="retake-title">Courses I can retake</h2>
          <button type="submit" className="icon-button" aria-label="Close">×</button>
        </header>
        <p className="checklist-note">Untick any course you don’t want to retake, or that IUB won’t let you retake. Suggested paths will never use an unticked course.</p>
        {options.length === 0 ? <p className="checklist-note empty-block">No course can be raised by a retake: every graded course is an A, or has no credits.</p> : <>
          <div className="retake-tools">
            <button type="button" className="text-button" onClick={() => onChange({ skip: [], maxCredits })}>Allow all</button>
            <button type="button" className="text-button" onClick={() => onChange({ skip: options.map(({ key }) => key), maxCredits })}>Allow none</button>
            <span className="retake-count">{options.length - options.filter(({ key }) => skipped.has(key)).length} of {options.length} allowed</span>
          </div>
          <ul className="retake-list">
            {options.map(({ key, code, title, credits, grade }) => (
              <li key={key}>
                <label>
                  <input type="checkbox" checked={!skipped.has(key)} onChange={() => toggle(key)}/>
                  <span className="retake-name"><span className="course-code">{code}</span><span className="course-title">{title}</span></span>
                  <span className="retake-grade">{grade} · {credits} cr<GainChip label="A adds" gain={gainOf(key)}/></span>
                </label>
              </li>
            ))}
          </ul>
        </>}
        <div className="retake-limit">
          <label className="field-label" htmlFor="max-credits">Most credits I can take next semester</label>
          <div className="target-row">
            <input id="max-credits" className="iras-input" type="number" min="1" max="40" inputMode="numeric" placeholder="No limit" value={maxCredits ?? ''}
              onChange={(event) => {
                const value = Number(event.target.value);
                onChange({ skip, maxCredits: event.target.value === '' || !Number.isFinite(value) || value <= 0 ? null : Math.min(40, value) });
              }}/>
            <span className="checklist-note">Optional. Check your own load limit with your advisor.</span>
          </div>
        </div>
        <footer className="retake-foot"><button type="submit" className="button">Done</button></footer>
      </form>
    </dialog>
  );
}

export default function CgpaPage({
  myCourses, setMyCourses, planned, setPlanned, iras, setIras, target, setTarget, courseIndex, identify, leftOptions, planLabel,
  creditsToGraduate, routeOptions, setRouteOptions, printReport, initialPath,
}) {
  const [filter, setFilter] = useState('all');
  const [pick, setPick] = useState('');
  const [path, setPath] = useState(paths.some(([id]) => id === initialPath) ? initialPath : 'choose');
  const [lastChange, setLastChange] = useState(null);
  const dialogRef = useRef(null);

  const rows = useMemo(() => Object.entries(myCourses).map(([key, entry]) => {
    const info = courseIndex.get(identify(key));
    return {
      key,
      code: displayCode(entry.code),
      title: entry.title ?? info?.title ?? '',
      credits: entry.credits ?? info?.credits ?? 3,
      guessed: entry.credits == null && info == null,
      grade: entry.grade ?? '',
    };
  }).sort((a, b) => a.code.localeCompare(b.code)), [myCourses, courseIndex, identify]);

  const plannedRows = useMemo(() => Object.entries(planned).map(([key, entry]) => ({
    key,
    code: displayCode(entry.code),
    title: entry.title ?? courseIndex.get(identify(key))?.title ?? '',
    credits: entry.credits ?? 3,
    grade: entry.grade ?? '',
    auto: entry.auto === true,
    retakeOf: myCourses[key]?.grade ?? null,
  })), [planned, myCourses, courseIndex, identify]);

  const current = summarize(rows);
  const graded = rows.filter(({ grade }) => grade);
  const needsGrade = rows.length - graded.length;
  const shown = filter === 'ungraded' ? rows.filter(({ grade }) => !grade) : rows;
  const state = standing(current.cgpa);
  const [tab, setTab] = useState(graded.length && initialPath !== 'grades' ? 'target' : 'grades');

  const irasValue = Number(iras);
  const irasDiff = iras && Number.isFinite(irasValue) && current.cgpa !== null ? current.cgpa - irasValue : null;

  const plannedWithGrades = plannedRows.filter(({ grade }) => grade);
  const semester = summarize(plannedWithGrades);
  const after = summarize(combine(rows, plannedWithGrades));
  // Each planned grade's share of the change after next semester.
  const deltaOf = (key) => {
    if (after.cgpa === null) return null;
    const without = cgpaWith(rows, plannedWithGrades.filter((entry) => entry.key !== key));
    return without === null ? null : after.cgpa - without;
  };
  const showAfter = tab === 'target' && plannedWithGrades.length > 0 && after.cgpa !== null && current.cgpa !== null;
  const shownCgpa = useTweened(current.cgpa);
  const shownAfter = useTweened(showAfter ? after.cgpa : null);
  const targetValue = Number(target);
  const validTarget = target !== '' && Number.isFinite(targetValue) && targetValue > 0 && targetValue <= 4;

  // Courses the student added themselves are fixed; suggested retakes (auto) are not.
  const fixedPlanned = plannedRows.filter(({ auto }) => !auto);
  const fixedKeys = new Set(fixedPlanned.map(({ key }) => key));
  // What an A adds to a retake next semester. New courses taken alongside add credits, so
  // each retake then counts for a little less.
  const newCredits = fixedPlanned.filter(({ key }) => gradePoint(myCourses[key]?.grade) === null).reduce((sum, { credits }) => sum + Math.max(0, credits), 0);
  const gainOf = (key) => gainFromA(rows, key, newCredits);
  const options = useMemo(() => retakeOptions(rows, fixedKeys), [rows, planned]);
  const skip = routeOptions.skip.filter((key) => options.some((option) => option.key === key));
  const allowed = options.filter(({ key }) => !skip.includes(key));
  const routeResult = useMemo(() => (validTarget && path === 'suggest'
    ? findRoutes({ current: rows, planned: fixedPlanned, target: targetValue, allowed, maxCredits: routeOptions.maxCredits })
    : null), [validTarget, path, rows, planned, targetValue, routeOptions]);
  const graduation = validTarget && path === 'graduation' && creditsToGraduate ? graduationAverage(rows, creditsToGraduate, targetValue) : null;
  const names = new Map([...rows, ...plannedRows].map(({ key, code }) => [key, code]));
  // Choose my path: every course a retake could raise, the biggest gain first. A retake the
  // student already planned counts as ticked.
  const choices = useMemo(() => retakeOptions(rows).sort((a, b) => (4 - gradePoint(b.grade)) * b.credits - (4 - gradePoint(a.grade)) * a.credits), [rows]);
  const choiceKeys = new Set(choices.map(({ key }) => key));
  const ticked = new Set([...routeOptions.picked, ...fixedKeys].filter((key) => choiceKeys.has(key)));
  const chosenPath = pathFor({ current: rows, planned: fixedPlanned, picked: routeOptions.picked, target: validTarget ? targetValue : 4 });
  const courseByKey = new Map([...plannedRows, ...rows].map((row) => [row.key, row]));
  const alreadyThere = current.cgpa !== null && validTarget && current.cgpa >= targetValue;

  // For the live bar: what the latest edit did to the CGPA.
  function noteChange(label, nextRows) {
    const next = summarize(nextRows).cgpa;
    setLastChange(next === null || current.cgpa === null ? null : { label, change: next - current.cgpa });
  }

  function update(key, field, value) {
    const edited = rows.find((row) => row.key === key);
    noteChange(field === 'grade' && value ? `${edited.code}: ${value}` : edited.code, rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
    setMyCourses((previous) => ({ ...previous, [key]: { ...previous[key], [field]: value === '' ? undefined : value } }));
  }

  function remove(key) {
    const entry = myCourses[key];
    if (entry?.grade && !window.confirm(`Remove ${displayCode(entry.code)} and its grade?`)) return;
    noteChange(`${displayCode(entry.code)} removed`, rows.filter((row) => row.key !== key));
    setMyCourses((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function addCourse(key, entry) {
    noteChange(`${displayCode(entry.code)}${entry.grade ? `: ${entry.grade}` : ' added'}`, [...rows.filter((row) => row.key !== key), { ...rows.find((row) => row.key === key), key, ...entry }]);
    setMyCourses((previous) => ({ ...previous, [key]: { ...previous[key], ...entry } }));
    cheer();
  }

  function updatePlanned(key, field, value) {
    setPlanned((previous) => ({ ...previous, [key]: { ...previous[key], [field]: value === '' ? undefined : value } }));
  }

  function removePlanned(key) {
    setPlanned((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function addPlanned(value) {
    setPick('');
    if (!value) return;
    const [source, key] = value.split('|');
    if (planned[key] && !planned[key].auto) return;
    const fromLeft = leftOptions.flatMap(({ courses }) => courses).find((course) => course.key === key);
    const done = myCourses[key];
    const info = courseIndex.get(key);
    const entry = source === 'retake'
      ? { code: done.code, title: done.title ?? info?.title, credits: done.credits ?? info?.credits ?? 3 }
      : { code: fromLeft.code, title: fromLeft.title, credits: fromLeft.credits };
    setPlanned((previous) => ({ ...previous, [key]: entry }));
  }

  const changeOptions = (change) => setRouteOptions((previous) => ({ ...previous, ...change }));

  function togglePick(key) {
    if (fixedKeys.has(key)) removePlanned(key);
    changeOptions({ picked: ticked.has(key) ? routeOptions.picked.filter((item) => item !== key) : [...routeOptions.picked, key] });
  }

  function clearPicks() {
    setPlanned((previous) => Object.fromEntries(Object.entries(previous).filter(([key, entry]) => entry.auto || !ticked.has(key))));
    changeOptions({ picked: [] });
  }

  // Put a route's courses and grades into next semester: suggested retakes from another
  // route are swapped out; courses the student added stay.
  function applyRoute(route) {
    cheer();
    setPlanned((previous) => {
      const next = {};
      for (const [key, entry] of Object.entries(previous)) {
        if (entry.auto && !route.grades[key]) continue;
        next[key] = route.grades[key] ? { ...entry, grade: route.grades[key] } : entry;
      }
      for (const { key, credits } of route.taking) {
        if (next[key]) continue;
        const done = myCourses[key];
        next[key] = { code: done.code, ...(done.title ? { title: done.title } : {}), credits, grade: route.grades[key], auto: true };
      }
      return next;
    });
  }

  const routeInUse = (route) => {
    const autoKeys = plannedRows.filter(({ auto }) => auto).map(({ key }) => key).sort().join('|');
    const routeAuto = route.taking.filter(({ key }) => !fixedKeys.has(key)).map(({ key }) => key).sort().join('|');
    return autoKeys === routeAuto && route.taking.every(({ key }) => planned[key]?.grade === route.grades[key]);
  };

  function finishSemester() {
    if (!plannedWithGrades.length) return;
    if (!window.confirm(`Move ${plannedWithGrades.length} graded course${plannedWithGrades.length === 1 ? '' : 's'} into your finished courses? Retakes replace the old grade.`)) return;
    setMyCourses((previous) => {
      const next = { ...previous };
      for (const { key, code, title, credits, grade } of plannedWithGrades) next[key] = { ...next[key], code, ...(title ? { title } : {}), credits, grade };
      return next;
    });
    setPlanned((previous) => Object.fromEntries(Object.entries(previous).filter(([, entry]) => !entry.grade)));
    // These retakes are done, so they shouldn't stay ticked as retakes to come.
    const done = new Set(plannedWithGrades.map(({ key }) => key));
    changeOptions({ picked: routeOptions.picked.filter((key) => !done.has(key)) });
    cheer();
  }

  // Required courses first, then choices, as in the planner's What's left tab.
  const leftGroups = leftOptions
    .map((item) => ({ ...item, courses: item.courses.filter(({ key, marked }) => !marked && (!planned[key] || planned[key].auto)) }))
    .filter(({ courses }) => courses.length)
    .sort((a, b) => (a.kind === 'required' ? 0 : 1) - (b.kind === 'required' ? 0 : 1));

  // The course menu; "Suggest a path" also offers retakes, which "Choose my path" lists itself.
  const coursePicker = (withRetakes) => (
    <>
      <label className={withRetakes ? 'field-label' : 'visually-hidden'} htmlFor="plan-pick">Add a course you’ll take</label>
      <select id="plan-pick" className="plan-pick" value={pick} disabled={!leftGroups.length && !(withRetakes && rows.length)} onChange={(event) => addPlanned(event.target.value)}>
        <option value="">{leftGroups.length ? 'Choose from what’s left…' : withRetakes && rows.length ? 'Choose a course to retake…' : 'Set up your plan first'}</option>
        {leftGroups.map((item) => (
          <optgroup key={`${item.section}:${item.id}`} label={`${item.section} · ${item.title}${item.kind === 'choose' ? ` (pick ${item.creditsLeft} cr)` : ''}`}>
            {item.courses.map((course) => <option key={course.key} value={`left|${course.key}`}>{course.code} · {course.title} ({course.credits} cr)</option>)}
          </optgroup>
        ))}
        {withRetakes && rows.length > 0 && <optgroup label="Retake a finished course (always included)">
          {rows.filter(({ key }) => !planned[key] || planned[key].auto).map((row) => <option key={row.key} value={`retake|${row.key}`}>{row.code}{row.grade ? ` · now ${row.grade}` : ''}</option>)}
        </optgroup>}
      </select>
      {!planLabel && <p className="form-hint">Pick your major and intake in the <a href="#/">planner</a> to choose from what’s left.</p>}
    </>
  );

  const openDialog = () => dialogRef.current?.showModal();
  const routes = routeResult?.routes ?? [];
  const highlightIndex = routes.length - 1;

  return (
    <div className="cgpa-page">
      <section className="cgpa-hero" aria-label="Your CGPA">
        <div className="hero-main">
          <HeroRing value={shownCgpa} after={showAfter ? shownAfter : null} target={tab === 'target' && validTarget ? targetValue : null} tone={state?.tone}/>
          <div className="hero-text">
            <h1 className="hero-label">Your CGPA</h1>
            <p className={`hero-value${state ? ` tone-${state.tone}` : ''}`}>{formatGpa(shownCgpa)}<span className="hero-scale"> / 4.00</span></p>
            <p className="hero-note">
              {current.cgpa === null ? 'Add your grades to calculate it.' : <>
                {state && <span className={`hero-standing tone-${state.tone}`}>{state.label}</span>}
                {` ${current.gpaCredits} credits counted · ${current.earned} earned`}
              </>}
            </p>
            {showAfter && <p className="hero-note hero-after">After next semester: <strong>{formatGpa(shownAfter)}</strong><span className={after.cgpa >= current.cgpa ? 'hero-change up' : 'hero-change down'}>{signed(after.cgpa - current.cgpa)}</span></p>}
          </div>
        </div>
        <div className="hero-side">
          <label className="cgpa-stat-label" htmlFor="iras">Check against iRAS</label>
          <input id="iras" className="iras-input" inputMode="decimal" placeholder="e.g. 3.42" value={iras} maxLength={4}
            onChange={(event) => setIras(event.target.value.replace(/[^0-9.]/g, ''))}/>
          <span className="cgpa-stat-note" role="status">
            {irasDiff === null ? 'Optional: type the CGPA iRAS shows'
              : Math.abs(irasDiff) < 0.005 ? <span className="ok-text">Matches iRAS ✓</span>
              : <span className="warn-text">Off by {Math.abs(irasDiff).toFixed(2)}. Usually a missing course, a wrong grade or a retake entered twice.</span>}
          </span>
        </div>
      </section>

      <div className="cgpa-tabs-row">
        <nav className="cgpa-tabs" aria-label="CGPA views">
          <button type="button" aria-pressed={tab === 'grades'} onClick={() => setTab('grades')}>
            Your grades <span className="chip">{rows.length}</span>{needsGrade > 0 && <span className="chip chip-reference">{needsGrade} need a grade</span>}
          </button>
          <button type="button" aria-pressed={tab === 'target'} onClick={() => setTab('target')}>Reach a target</button>
        </nav>
        {rows.length > 0 && <button type="button" className="button-secondary" onClick={printReport}>Save PDF</button>}
      </div>

      {tab === 'target' && needsGrade > 0 && <p className="grade-nudge">
        {plural(needsGrade, 'course')} {needsGrade === 1 ? 'has' : 'have'} no grade yet, so {needsGrade === 1 ? 'it isn’t' : 'they aren’t'} in your CGPA. <button type="button" className="text-button" onClick={() => setTab('grades')}>Add {needsGrade === 1 ? 'it' : 'them'}</button>
      </p>}

      {tab === 'target' && <>
        <section className="target-bar" aria-label="Target CGPA">
          <label className="target-question" htmlFor="target">I want a CGPA of</label>
          <input id="target" className="target-input" inputMode="decimal" placeholder="e.g. 3.5" maxLength={4} value={target}
            onChange={(event) => setTarget(event.target.value.replace(/[^0-9.]/g, ''))}/>
          <label className="target-slider">
            <span className="visually-hidden">Target CGPA slider</span>
            <input type="range" min="2" max="4" step="0.05" value={validTarget ? Math.min(4, Math.max(2, targetValue)) : 3}
              onChange={(event) => setTarget(Number(event.target.value).toFixed(2))}/>
            <span className="target-slider-scale" aria-hidden="true"><span>2.00</span><span>3.00</span><span>4.00</span></span>
          </label>
          <span className="target-picks" aria-label="Quick picks">
            {['3.00', '3.25', '3.50', '3.75'].map((value) => (
              <button key={value} type="button" className={Number(target) === Number(value) ? 'target-pick picked' : 'target-pick'} onClick={() => setTarget(value)}>{value}</button>
            ))}
          </span>
          {target && !validTarget && <p className="target-answer warn-text" role="status">Enter a CGPA from 0.01 to 4.00.</p>}
        </section>

        <div className="path-options" role="group" aria-label="How do you want to get there?">
          {paths.map(([id, label, note]) => (
            <button key={id} type="button" aria-pressed={path === id} onClick={() => setPath(id)}><strong>{label}</strong><span>{note}</span></button>
          ))}
        </div>

        {path === 'choose' && <ChoosePath target={validTarget ? targetValue : null} path={chosenPath} options={choices} ticked={ticked}
          onToggle={togglePick} onAdd={(keys) => changeOptions({ picked: [...new Set([...routeOptions.picked, ...keys])] })} onClear={clearPicks}
          newCourses={fixedPlanned.filter(({ key }) => !choiceKeys.has(key))} onRemoveNew={removePlanned} picker={coursePicker(false)}
          courses={courseByKey} gainOf={gainOf} creditsToGraduate={creditsToGraduate} newCredits={newCredits}
          limit={{ credits: routeOptions.maxCredits ?? heavyLoad, own: Boolean(routeOptions.maxCredits) }}
          inUse={Boolean(chosenPath.route?.reachable) && routeInUse(chosenPath.route)} hasPlan={plannedWithGrades.length > 0} onSave={() => applyRoute(chosenPath.route)} showGrades={() => setTab('grades')}/>}

        {path === 'graduation' ? (
          <section className="panel graduation-panel" role="status">
            {!validTarget ? <p className="checklist-note">Type the CGPA you want to graduate with.</p>
              : !creditsToGraduate ? <p className="checklist-note">Pick your major and intake in the <a href="#/">planner</a> so CreditMap knows how many credits you have left.</p>
              : <>
                <p className="graduation-answer">
                  {graduation.alreadyMet ? <>With about <strong>{graduation.creditsLeft} credits</strong> left, any passing grade keeps you at {targetValue.toFixed(2)} or above.</>
                    : graduation.reachable ? <>With about <strong>{graduation.creditsLeft} credits</strong> left, you need an average of <strong>{graduation.needed.toFixed(2)}</strong>: about <span className="grade-pill">{gradeFor(graduation.needed)}</span> in every remaining course.</>
                    : <>Not reachable with new courses alone: straight A’s in your ~{graduation.creditsLeft} remaining credits end at <strong>{floorGpa(graduation.best)}</strong>.</>}
                </p>
                <p className="checklist-note">Retakes lower what you need, because they replace old grades without adding credits. Use <button type="button" className="text-button" onClick={() => setPath('choose')}>Choose my path</button> to see what retakes can do. Credits left come from the planner and are an estimate.</p>
              </>}
          </section>
        ) : (path === 'suggest' || plannedWithGrades.length > 0) && (
          <div className={path === 'suggest' ? 'route-layout' : 'plan-layout'}>
            {path === 'suggest' && <section className="panel routes-panel" aria-labelledby="routes-title">
              <div className="panel-head">
                <h2 id="routes-title">{validTarget ? `Ways to reach ${targetValue.toFixed(2)}` : 'Ways to reach your target'}</h2>
                {validTarget && options.length > 0 && <button type="button" className="button-secondary" onClick={openDialog}>
                  Set limits{skip.length ? ` · ${skip.length} ruled out` : ''}{routeOptions.maxCredits ? ` · max ${routeOptions.maxCredits} cr` : ''}
                </button>}
              </div>
              <div role="status">
                {!validTarget ? <div className="route-empty">
                    <p><strong>Pick a target above.</strong> You’ll get up to three routes to it:</p>
                    <ul>
                      <li><strong>Fewest courses</strong>: retake as little as possible, aim higher.</li>
                      <li><strong>Easiest grades</strong>: retake more, so every course needs a lower grade.</li>
                      <li><strong>Balanced</strong>: in between, when it helps.</li>
                    </ul>
                  </div>
                  : alreadyThere && fixedPlanned.length === 0 ? <p className="checklist-note empty-block">You’re already at {formatGpa(current.cgpa)}. Add next semester’s courses to see the grades that keep you at {targetValue.toFixed(2)}.</p>
                  : routes.length === 0 ? (
                    <div className="route-none">
                      <p><strong>Not reachable next semester.</strong> {routeResult?.best != null ? <>The most you could reach with these courses and retakes is <strong>{floorGpa(routeResult.best)}</strong>.</> : 'Add courses you plan to take, or allow some retakes.'}</p>
                      <p className="checklist-note">Try allowing more retakes, raising your credit limit, adding courses, or switching to <button type="button" className="text-button" onClick={() => setPath('graduation')}>by graduation</button>.</p>
                    </div>
                  ) : <>
                    <p className="checklist-note route-intro">
                      {routes.length > 1 ? 'Fewer courses means higher grades; more retakes means lower grades everywhere. Pick what suits you.' : 'Only one route works with your current choices.'}
                    </p>
                    <div className="route-grid">
                      {routes.map((route, index) => (
                        <RouteCard key={route.label} route={route} names={names} highlight={index === highlightIndex && routes.length > 1}
                          heavy={!routeOptions.maxCredits && route.credits > heavyLoad}
                          inUse={routeInUse(route)} onUse={() => applyRoute(route)}/>
                      ))}
                    </div>
                  </>}
              </div>
              <p className="checklist-note route-fineprint">Grades are what you’d need, not a prediction. Retakes count only their latest grade (Green Book).</p>
            </section>}

            <section className="panel semester-panel" aria-labelledby="plan-title">
              <div className="panel-head">
                <h2 id="plan-title">{path === 'suggest' ? 'Next semester' : 'My saved plan'}</h2>
              </div>
              {path === 'choose' && <p className="checklist-note plan-hint">Change an expected grade to see what it does to your CGPA.</p>}
              {path === 'suggest' && coursePicker(true)}

              {plannedRows.length === 0 ? <p className="checklist-note empty-block">Add the courses you plan to take. Routes then add retakes for you when they help.</p> : <>
                <table className="grade-table plan-table">
                  <thead><tr><th scope="col">Course</th><th scope="col">Credits</th><th scope="col">Expected</th><th scope="col"><span className="visually-hidden">Remove</span></th></tr></thead>
                  <tbody>
                    {plannedRows.map((row) => (
                      <tr key={row.key}>
                        <th scope="row">
                          <span className="course-code">{row.code}</span>
                          <span className="course-title">{row.title}</span>
                          {row.retakeOf && <small className="row-note row-pending">Retake: replaces {row.retakeOf}</small>}
                          {row.grade && deltaOf(row.key) !== null && <small className={deltaOf(row.key) >= 0 ? 'row-delta up' : 'row-delta down'}>{signed(deltaOf(row.key))} on your CGPA</small>}
                        </th>
                        <td><CreditsInput value={row.credits} onChange={(value) => updatePlanned(row.key, 'credits', value)} label={`Credits for ${row.code}`}/></td>
                        <td><GradePicker name={`plan-${row.key}`} value={row.grade} onChange={(value) => updatePlanned(row.key, 'grade', value)} label={`Expected grade for ${row.code}`}/></td>
                        <td><button type="button" className="icon-button" aria-label={`Remove ${row.code}`} title="Remove" onClick={() => removePlanned(row.key)}>×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="plan-results" role="status">
                  <Stat label="Semester GPA" value={formatGpa(semester.cgpa)} note={plannedWithGrades.length < plannedRows.length ? 'Pick an expected grade for each' : `${semester.gpaCredits} credits`}/>
                  <Stat label="CGPA after" value={formatGpa(after.cgpa)} note={current.cgpa !== null && after.cgpa !== null ? `${after.cgpa >= current.cgpa ? '+' : ''}${(after.cgpa - current.cgpa).toFixed(2)} from now` : ''} tone={standing(after.cgpa)?.tone}/>
                </div>

                {plannedWithGrades.length > 0 && <p className="checklist-end">
                  <button type="button" className="text-button" onClick={finishSemester}>Semester finished? Move these grades to your courses</button>
                </p>}
              </>}
            </section>
          </div>
        )}
      </>}

      {tab === 'grades' && (
        <section className="panel cgpa-courses" aria-labelledby="my-courses-title">
          <div className="panel-head">
            <h2 id="my-courses-title">Your courses <span className="chip">{rows.length}</span></h2>
            {rows.length > 0 && <div className="segmented" role="group" aria-label="Show courses">
              <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
              <button type="button" aria-pressed={filter === 'ungraded'} onClick={() => setFilter('ungraded')}>Needs grade{needsGrade ? ` (${needsGrade})` : ''}</button>
            </div>}
          </div>
          <p className="checklist-note grades-intro">Courses you tick in the planner appear here. Pick the latest grade for each; for a retake, only the latest grade counts.{current.cgpa !== null && ' What an A adds is worked out again after every change, and gets smaller as your credits grow.'}</p>
          {rows.length === 0 ? (
            <p className="checklist-note empty-block">No courses yet. Tick finished courses in the <a href="#/">planner</a>, or add them below.</p>
          ) : (
            <table className="grade-table">
              <thead><tr><th scope="col">Course</th><th scope="col">Credits</th><th scope="col">Grade</th><th scope="col"><span className="visually-hidden">Remove</span></th></tr></thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row.key} className={row.grade ? '' : 'row-ungraded'}>
                    <th scope="row">
                      <span className="course-code">{row.code}</span><span className="course-title">{row.title}</span>
                      {(!row.grade || gradePoint(row.grade) !== null) && <GainChip label={row.grade ? 'Retake to A:' : 'An A adds'} gain={gainFromA(rows, row.key)}/>}
                    </th>
                    <td><CreditsInput value={row.credits} guessed={row.guessed} onChange={(value) => update(row.key, 'credits', value)} label={`Credits for ${row.code}`}/></td>
                    <td><GradePicker name={`grade-${row.key}`} value={row.grade} onChange={(value) => update(row.key, 'grade', value)} label={`Grade for ${row.code}`}/></td>
                    <td><button type="button" className="icon-button" aria-label={`Remove ${row.code}`} title="Remove" onClick={() => remove(row.key)}>×</button></td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={4} className="checklist-note">Every course has a grade.</td></tr>}
              </tbody>
            </table>
          )}
          {current.cgpa !== null && <p className="live-bar" role="status">
            <span>Your CGPA <strong>{formatGpa(current.cgpa)}</strong></span>
            <span className="live-change">{lastChange ? <>{lastChange.label} <strong>{Math.abs(lastChange.change) < 0.005 ? 'no change' : signed(lastChange.change)}</strong></> : `${current.gpaCredits} credits counted`}</span>
          </p>}
          <h3 className="sub-title">Add a course</h3>
          <p className="checklist-note">For courses the planner doesn’t list: an F you haven’t retaken yet, a free elective, or a course from another major.</p>
          <AddCourse onAdd={addCourse} courseIndex={courseIndex} identify={identify}/>
          {graded.length > 0 && <p className="checklist-end"><button type="button" className="text-button" onClick={() => setTab('target')}>Next: set a target CGPA →</button></p>}
        </section>
      )}

      <RetakeDialog dialogRef={dialogRef} options={options} skip={skip} maxCredits={routeOptions.maxCredits} onChange={changeOptions} gainOf={gainOf}/>

      <section className="panel cgpa-rules" aria-labelledby="rules-title">
        <details>
          <summary><h2 id="rules-title">How IUB counts your CGPA</h2></summary>
          <div className="rules-body">
            <table className="scale-table">
              <thead><tr><th scope="col">Grade</th><th scope="col">Points</th><th scope="col">Marks</th></tr></thead>
              <tbody>{gradeScale.map(([grade, points, marks]) => <tr key={grade}><td>{grade}</td><td>{points.toFixed(2)}</td><td>{marks}</td></tr>)}</tbody>
            </table>
            <ul className="explain">
              <li><strong>CGPA</strong> = sum of (grade points × credits) ÷ credits, over courses with a letter grade A to F.</li>
              <li><strong>Retakes:</strong> only the latest grade counts toward your CGPA (Green Book, Autumn 2021 and Autumn 2026). Enter each course once, with its latest grade.</li>
              <li><strong>F</strong> counts as 0.00 until you retake the course, and stays on your transcript.</li>
              <li><strong>W, I, P, S, U and Y</strong> are listed at 0 points. IUB doesn’t say whether they count in the CGPA’s credits, so CreditMap leaves them out. An <strong>I</strong> turns into an F if the work isn’t finished by the end of the next semester.</li>
              <li><strong>Changed major?</strong> Your transcript keeps every course, so CreditMap counts them all. IUB’s Green Book doesn’t say how courses from a previous major are treated; ask the Registrar if your iRAS CGPA differs.</li>
              <li><strong>Paths</strong> only do the arithmetic; the grades are what you’d need, not a prediction. Whether a course can be retaken, and how many credits you may take, is up to IUB and your advisor.</li>
              <li>IUB needs a CGPA of at least <strong>2.00</strong> to graduate; below 2.00 means probation. Honours at graduation: Cum Laude 3.60–3.79, Magna 3.80–3.94, Summa 3.95+.</li>
              <li>CreditMap shows two decimals. iRAS is the official figure.</li>
            </ul>
            <p className="checklist-note">Sources: <a href={gradingNotice} target="_blank" rel="noreferrer">IUB Uniform Grading System (19 Apr 2026)</a> · <a href={policyUpdate} target="_blank" rel="noreferrer">Academic policy update (Spring 2026)</a> · <a href={greenBook2026} target="_blank" rel="noreferrer">Green Book, Autumn 2026</a> · <a href={greenBook2021} target="_blank" rel="noreferrer">Green Book, Autumn 2021</a></p>
          </div>
        </details>
      </section>

    </div>
  );
}
