import { useMemo, useState } from 'react';
import {
  gradeScale, otherGrades, summarize, combine, requiredAverage, gradeFor, standing, formatGpa,
} from './cgpa.js';
import { courseKey } from './progress.js';
import { formatCode } from './import/rules.js';

const greenBook2026 = 'https://ar.iub.edu.bd/handle/11348/1600';
const greenBook2021 = 'https://ar.iub.edu.bd/handle/11348/539';
const gradingNotice = 'https://iub.ac.bd/document/notification-regarding-grade-reporting-deadline_spring-2026-410bc318-5cda-4044-9a96-ca12f794102a.pdf#page=2';
const policyUpdate = 'https://iub.ac.bd/document/important-academic-policy-updates-a694112b-b8bb-4e85-99f3-d04940b8a8ef.pdf';

const displayCode = (code) => (code.includes(' ') ? code : formatCode(code));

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

export default function CgpaPage({
  myCourses, setMyCourses, planned, setPlanned, iras, setIras, target, setTarget, courseIndex, identify, leftOptions, planLabel, clearEverything,
}) {
  const [filter, setFilter] = useState('all');
  const [pick, setPick] = useState('');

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
    retakeOf: myCourses[key]?.grade ?? null,
  })), [planned, myCourses, courseIndex, identify]);

  const current = summarize(rows);
  const graded = rows.filter(({ grade }) => grade);
  const needsGrade = rows.length - graded.length;
  const shown = filter === 'ungraded' ? rows.filter(({ grade }) => !grade) : rows;
  const state = standing(current.cgpa);

  const irasValue = Number(iras);
  const irasDiff = iras && Number.isFinite(irasValue) && current.cgpa !== null ? current.cgpa - irasValue : null;

  const plannedWithGrades = plannedRows.filter(({ grade }) => grade);
  const semester = summarize(plannedWithGrades);
  const after = summarize(combine(rows, plannedWithGrades));
  const targetValue = Number(target);
  const goal = target && Number.isFinite(targetValue) && targetValue > 0 && targetValue <= 4 ? requiredAverage(rows, plannedRows, targetValue) : null;

  function update(key, field, value) {
    setMyCourses((previous) => ({ ...previous, [key]: { ...previous[key], [field]: value === '' ? undefined : value } }));
  }

  function remove(key) {
    const entry = myCourses[key];
    if (entry?.grade && !window.confirm(`Remove ${displayCode(entry.code)} and its grade?`)) return;
    setMyCourses((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  function addCourse(key, entry) {
    setMyCourses((previous) => ({ ...previous, [key]: { ...previous[key], ...entry } }));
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
    if (planned[key]) return;
    const fromLeft = leftOptions.flatMap(({ courses }) => courses).find((course) => course.key === key);
    const done = myCourses[key];
    const info = courseIndex.get(key);
    const entry = source === 'retake'
      ? { code: done.code, title: done.title ?? info?.title, credits: done.credits ?? info?.credits ?? 3 }
      : { code: fromLeft.code, title: fromLeft.title, credits: fromLeft.credits };
    setPlanned((previous) => ({ ...previous, [key]: entry }));
  }

  function fillToTarget() {
    if (!goal?.reachable || goal.alreadyMet) return;
    const grade = gradeFor(goal.needed);
    setPlanned((previous) => Object.fromEntries(Object.entries(previous).map(([key, entry]) => [key, { ...entry, grade }])));
  }

  function finishSemester() {
    if (!plannedWithGrades.length) return;
    if (!window.confirm(`Move ${plannedWithGrades.length} graded course${plannedWithGrades.length === 1 ? '' : 's'} into your finished courses? Retakes replace the old grade.`)) return;
    setMyCourses((previous) => {
      const next = { ...previous };
      for (const { key, code, title, credits, grade } of plannedWithGrades) next[key] = { ...next[key], code, ...(title ? { title } : {}), credits, grade };
      return next;
    });
    setPlanned((previous) => Object.fromEntries(Object.entries(previous).filter(([, entry]) => !entry.grade)));
  }

  // Required courses first, then choices, as in the planner's What's left tab.
  const leftGroups = leftOptions
    .map((item) => ({ ...item, courses: item.courses.filter(({ key, marked }) => !marked && !planned[key]) }))
    .filter(({ courses }) => courses.length)
    .sort((a, b) => (a.kind === 'required' ? 0 : 1) - (b.kind === 'required' ? 0 : 1));

  return (
    <div className="cgpa-page">
      <div className="intro cgpa-intro">
        <h1>CGPA calculator</h1>
        <p>Your finished courses come from the planner. Add each grade to see your CGPA, then plan next semester.</p>
      </div>

      <section className="panel cgpa-summary" aria-label="Your CGPA">
        <Stat label="Your CGPA" value={formatGpa(current.cgpa)} note={current.cgpa === null ? 'Add grades below to calculate it' : `${current.gpaCredits} credits counted · ${graded.length} graded`} tone={state?.tone}/>
        <Stat label="Credits earned" value={current.earned} note="Passed courses, including P and S"/>
        <Stat label="Standing" value={state ? state.label : '—'} note={state?.note ?? 'Shown once you add grades'} tone={state?.tone}/>
        <div className="cgpa-stat cgpa-iras">
          <label className="cgpa-stat-label" htmlFor="iras">Check against iRAS</label>
          <input id="iras" className="iras-input" inputMode="decimal" placeholder="e.g. 3.42" value={iras} maxLength={4}
            onChange={(event) => setIras(event.target.value.replace(/[^0-9.]/g, ''))}/>
          <span className="cgpa-stat-note" role="status">
            {irasDiff === null ? 'Optional: type your iRAS CGPA'
              : Math.abs(irasDiff) < 0.005 ? <span className="ok-text">Matches iRAS ✓</span>
              : <span className="warn-text">Off by {Math.abs(irasDiff).toFixed(2)}. A missing course, a wrong grade or a retake entered twice is usually why.</span>}
          </span>
        </div>
      </section>

      <div className="cgpa-columns">
        <section className="panel cgpa-courses" aria-labelledby="my-courses-title">
          <div className="panel-head">
            <h2 id="my-courses-title">Your courses <span className="chip">{rows.length}</span></h2>
            {rows.length > 0 && <div className="segmented" role="group" aria-label="Show courses">
              <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
              <button type="button" aria-pressed={filter === 'ungraded'} onClick={() => setFilter('ungraded')}>Needs grade{needsGrade ? ` (${needsGrade})` : ''}</button>
            </div>}
          </div>
          {rows.length === 0 ? (
            <p className="checklist-note empty-block">No courses yet. Tick finished courses in the <a href="#/">planner</a>, or add them below.</p>
          ) : (
            <table className="grade-table">
              <thead><tr><th scope="col">Course</th><th scope="col">Credits</th><th scope="col">Grade</th><th scope="col"><span className="visually-hidden">Remove</span></th></tr></thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row.key} className={row.grade ? '' : 'row-ungraded'}>
                    <th scope="row"><span className="course-code">{row.code}</span><span className="course-title">{row.title}</span></th>
                    <td><CreditsInput value={row.credits} guessed={row.guessed} onChange={(value) => update(row.key, 'credits', value)} label={`Credits for ${row.code}`}/></td>
                    <td><GradeSelect value={row.grade} onChange={(value) => update(row.key, 'grade', value)} label={`Grade for ${row.code}`}/></td>
                    <td><button type="button" className="icon-button" aria-label={`Remove ${row.code}`} title="Remove" onClick={() => remove(row.key)}>×</button></td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={4} className="checklist-note">Every course has a grade.</td></tr>}
              </tbody>
            </table>
          )}
          <h3 className="sub-title">Add a course</h3>
          <p className="checklist-note">For courses the planner doesn’t list: an F you haven’t retaken yet, a free elective, or a course from another major. For a retake, enter only the latest grade.</p>
          <AddCourse onAdd={addCourse} courseIndex={courseIndex} identify={identify}/>
        </section>

        <section className="panel cgpa-plan" aria-labelledby="plan-title">
          <div className="panel-head">
            <h2 id="plan-title">Plan next semester</h2>
          </div>
          <label className="field-label" htmlFor="plan-pick">Add a course</label>
          <select id="plan-pick" className="plan-pick" value={pick} onChange={(event) => addPlanned(event.target.value)}>
            <option value="">{leftGroups.length ? 'Choose from what’s left…' : rows.length ? 'Choose a course to retake…' : 'Set up your plan first'}</option>
            {leftGroups.map((item) => (
              <optgroup key={`${item.section}:${item.id}`} label={`${item.section} · ${item.title}${item.kind === 'choose' ? ` (pick ${item.creditsLeft} cr)` : ''}`}>
                {item.courses.map((course) => <option key={course.key} value={`left|${course.key}`}>{course.code} · {course.title} ({course.credits} cr)</option>)}
              </optgroup>
            ))}
            {rows.length > 0 && <optgroup label="Retake a finished course">
              {rows.filter(({ key }) => !planned[key]).map((row) => <option key={row.key} value={`retake|${row.key}`}>{row.code}{row.grade ? ` · now ${row.grade}` : ''}</option>)}
            </optgroup>}
          </select>
          {!planLabel && <p className="form-hint">Pick your major and intake in the <a href="#/">planner</a> to choose from what’s left.</p>}

          {plannedRows.length > 0 && <>
            <table className="grade-table plan-table">
              <thead><tr><th scope="col">Course</th><th scope="col">Credits</th><th scope="col">Expected</th><th scope="col"><span className="visually-hidden">Remove</span></th></tr></thead>
              <tbody>
                {plannedRows.map((row) => (
                  <tr key={row.key}>
                    <th scope="row">
                      <span className="course-code">{row.code}</span>
                      <span className="course-title">{row.title}</span>
                      {row.retakeOf && <small className="row-note row-pending">Retake: replaces {row.retakeOf}</small>}
                    </th>
                    <td><CreditsInput value={row.credits} onChange={(value) => updatePlanned(row.key, 'credits', value)} label={`Credits for ${row.code}`}/></td>
                    <td><GradeSelect value={row.grade} onChange={(value) => updatePlanned(row.key, 'grade', value)} label={`Expected grade for ${row.code}`} placeholder="Expected"/></td>
                    <td><button type="button" className="icon-button" aria-label={`Remove ${row.code}`} title="Remove" onClick={() => removePlanned(row.key)}>×</button></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="plan-results" role="status">
              <Stat label="Semester GPA" value={formatGpa(semester.cgpa)} note={plannedWithGrades.length < plannedRows.length ? 'Pick expected grades for all courses' : `${semester.gpaCredits} credits`}/>
              <Stat label="CGPA after" value={formatGpa(after.cgpa)} note={current.cgpa !== null && after.cgpa !== null ? `${after.cgpa >= current.cgpa ? '+' : ''}${(after.cgpa - current.cgpa).toFixed(2)} from now` : ''} tone={standing(after.cgpa)?.tone}/>
            </div>

            <div className="target-box">
              <label className="field-label" htmlFor="target">Target CGPA after this semester</label>
              <div className="target-row">
                <input id="target" className="iras-input" inputMode="decimal" placeholder="e.g. 3.50" maxLength={4} value={target}
                  onChange={(event) => setTarget(event.target.value.replace(/[^0-9.]/g, ''))}/>
                {goal?.reachable && !goal.alreadyMet && <button type="button" className="button-secondary" onClick={fillToTarget}>Set grades to reach it</button>}
              </div>
              {target && !goal && <p className="target-answer warn-text" role="status">Enter a target CGPA from 0.01 to 4.00.</p>}
              {goal && <p className="target-answer" role="status">
                {goal.alreadyMet ? `You’re already there: you stay at ${targetValue.toFixed(2)} or above whatever grades you get in these ${goal.plannedCredits} credits.`
                  : goal.reachable ? <>You need an average of <strong>{goal.needed.toFixed(2)}</strong> over these {goal.plannedCredits} credits, about <strong>{gradeFor(goal.needed)}</strong> in each.</>
                  : <>Not reachable this semester: straight A’s would bring you to <strong>{(Math.floor(goal.best * 100) / 100).toFixed(2)}</strong>. Add more courses or plan across more semesters.</>}
              </p>}
            </div>

            {plannedWithGrades.length > 0 && <p className="checklist-end">
              <button type="button" className="text-button" onClick={finishSemester}>Semester finished? Move these grades to your courses</button>
            </p>}
          </>}
          {plannedRows.length === 0 && <p className="checklist-note empty-block">Add the courses you plan to take. Pick expected grades to see your semester GPA, your CGPA after, and what you need for a target.</p>}
        </section>
      </div>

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
              <li>IUB needs a CGPA of at least <strong>2.00</strong> to graduate; below 2.00 means probation. Honours at graduation: Cum Laude 3.60–3.79, Magna 3.80–3.94, Summa 3.95+.</li>
              <li>CreditMap shows two decimals. iRAS is the official figure.</li>
            </ul>
            <p className="checklist-note">Sources: <a href={gradingNotice} target="_blank" rel="noreferrer">IUB Uniform Grading System (19 Apr 2026)</a> · <a href={policyUpdate} target="_blank" rel="noreferrer">Academic policy update (Spring 2026)</a> · <a href={greenBook2026} target="_blank" rel="noreferrer">Green Book, Autumn 2026</a> · <a href={greenBook2021} target="_blank" rel="noreferrer">Green Book, Autumn 2021</a></p>
          </div>
        </details>
      </section>

      <p className="privacy-line">
        Saved only in this browser on this device. Nothing is uploaded.
        <button type="button" className="text-button quiet" onClick={clearEverything}>Clear everything</button>
      </p>
    </div>
  );
}
