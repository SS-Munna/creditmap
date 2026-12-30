// "Choose my path": the student ticks the courses they'll retake (and adds new ones), and
// the answer beside the list says which grade each needs, or how much more is needed.
// The arithmetic is pathFor in cgpa.js.
import { useRef, useState } from 'react';
import { formatGpa } from './cgpa.js';
import { GainChip } from './live.jsx';

const firstShown = 8;
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
// Floor, so a CGPA just under the target never shows as the target.
const floorGpa = (value) => (Math.floor(value * 100 + 1e-9) / 100).toFixed(2);

// How far the chosen courses get on the way from today's CGPA to the target.
function Meter({ now, best, target }) {
  const from = now ?? 0;
  const share = target > from ? Math.max(3, Math.min(100, ((best - from) / (target - from)) * 100)) : 100;
  return (
    <div className="path-meter" aria-hidden="true">
      <div className="path-meter-track"><span style={{ width: `${share}%` }}/></div>
      <div className="path-meter-ends"><span>{now === null ? '0.00' : formatGpa(now)} now</span><span>{target.toFixed(2)} target</span></div>
    </div>
  );
}

// The retakes that help most, as one-tap buttons, plus the new-course alternative.
function MoreNeeded({ path, picks, courses, gainOf, onAdd, creditsToGraduate }) {
  const helpful = path.rest.slice(0, Math.min(5, path.more + 2));
  const { newCredits } = path;
  const tooMany = creditsToGraduate && newCredits > creditsToGraduate;
  return (
    <div className="path-more">
      <p><strong>Retake at least {path.more}{path.route?.retakes ? ' more' : ''}, with A’s.</strong> {helpful.length > 1 ? 'These help most:' : 'This one helps most:'}</p>
      <div className="path-chips">
        {helpful.map(({ key }) => (
          <button key={key} type="button" className="path-chip" onClick={() => onAdd([key])}>
            <span aria-hidden="true">+</span> {courses.get(key)?.code ?? key}
            <small>{courses.get(key)?.grade} → A: +{gainOf(key).toFixed(2)}</small>
          </button>
        ))}
      </div>
      {path.more > 1 && <button type="button" className="text-button" onClick={() => onAdd(path.rest.slice(0, path.more).map(({ key }) => key))}>Tick the best {path.more} for me</button>}
      {newCredits > 0 && <p className="checklist-note">
        {tooMany ? <>New courses alone can’t do it: that would take about {newCredits} credits of A’s, and you have about {creditsToGraduate} left.</>
          : <>Or take about <strong>{newCredits} {picks ? 'more ' : ''}credits</strong> of new courses and get an A in each.</>}
      </p>}
      {path.more > 6 && <p className="checklist-note">That’s a lot for one semester. Spread it out, or try a lower target first.</p>}
    </div>
  );
}

function Answer({ target, path, picks, courses, gainOf, onAdd, creditsToGraduate, limit, inUse, hasPlan, onSave, showGrades }) {
  if (target === null) {
    return <><h2>What you need</h2><p className="checklist-note">Set your target above, and the grades you need appear here.</p></>;
  }
  const goal = target.toFixed(2);
  if (path.now === null && !path.route) {
    return <><h2>What you need</h2><p className="checklist-note">Add your grades first, so CreditMap knows your CGPA. <button type="button" className="text-button" onClick={showGrades}>Add grades</button></p></>;
  }
  if (path.status === 'met') {
    return (
      <>
        <p className="path-verdict good" role="status">You’re there ✓</p>
        <h2>You’re already at {formatGpa(path.now)}</h2>
        <p className="checklist-note">Nothing more is needed for {goal}. Tick a course or add a new one to see the grade that keeps you there.</p>
      </>
    );
  }
  if (path.status === 'enough') {
    const { route } = path;
    const ordered = [...route.taking.filter(({ retakeOf }) => retakeOf), ...route.taking.filter(({ retakeOf }) => !retakeOf)];
    const hard = ['A', 'A-'].includes(route.top) && path.rest.length > 0;
    return (
      <>
        <p className="path-verdict good" role="status">Enough ✓ <span>No more courses needed</span></p>
        <h2>Get these grades to reach {goal}</h2>
        <ul className="route-grades path-grades">
          {ordered.map(({ key, retakeOf, credits }) => (
            <li key={key}>
              <span className="path-course">
                <span className="course-code">{courses.get(key)?.code ?? key}</span>
                <span className="course-title">{courses.get(key)?.title}</span>
                <small>{retakeOf ? `retake · now ${retakeOf}` : 'new course'} · {credits} cr</small>
              </span>
              <span className="path-get"><span>get</span> <strong className="grade-pill">{route.grades[key]}</strong></span>
            </li>
          ))}
        </ul>
        {route.anyPass ? <p className="checklist-note">{route.retakes ? 'Any grade better than last time is enough.' : 'Any passing grade is enough.'}</p>
          : hard && <p className="checklist-note">Want easier grades? Tick another course to retake.</p>}
        {limit && route.credits > limit.credits && <p className="route-warn">{route.credits} credits is {limit.own ? `over your ${limit.credits}-credit limit` : 'a heavy semester'}. You can spread retakes over more than one.</p>}
        <footer className="route-foot">
          <span>CGPA after <strong>{formatGpa(route.cgpa)}</strong></span>
          <button type="button" className={inUse ? 'button-secondary' : 'button'} onClick={onSave} disabled={inUse}>{inUse ? 'Saved ✓' : hasPlan ? 'Update my plan' : 'Save as my plan'}</button>
        </footer>
      </>
    );
  }
  const short = path.status === 'short';
  return (
    <>
      <p className={short ? 'path-verdict warn' : 'path-verdict'} role="status">{short ? 'Not enough yet' : 'Pick your courses'}</p>
      <h2>{short ? <>{picks === 1 ? 'An A in this course gets' : `Straight A’s in these ${picks} get`} you to {floorGpa(path.best)}</> : <>From {floorGpa(path.now)} to {goal}</>}</h2>
      {short && <Meter now={path.now} best={path.best} target={target}/>}
      {path.more && <MoreNeeded path={path} picks={picks} courses={courses} gainOf={gainOf} onAdd={onAdd} creditsToGraduate={creditsToGraduate}/>}
      {!path.more && path.newCredits > 0 && <p className="checklist-note">Take about <strong>{path.newCredits} more credits</strong> of new courses and get an A in each.</p>}
    </>
  );
}

export default function ChoosePath({
  target, path, options, ticked, onToggle, onAdd, onClear, newCourses, onRemoveNew, picker, courses, gainOf, creditsToGraduate, newCredits, limit, inUse, hasPlan, onSave, showGrades,
}) {
  const [showAll, setShowAll] = useState(false);
  const answerRef = useRef(null);
  const picks = ticked.size + newCourses.length;
  const visible = showAll ? options : options.filter(({ key }, index) => index < firstShown || ticked.has(key));
  const verdict = target === null || !path.route ? '' : path.status === 'enough' ? 'Enough ✓' : `${path.more ?? 'Some'} more needed`;
  return (
    <div className="path-layout">
      <section className="panel path-picker" aria-labelledby="path-title">
        <div className="panel-head">
          <h2 id="path-title">Tick what you’ll retake</h2>
          {ticked.size > 0 && <button type="button" className="text-button" onClick={onClear}>Untick all ({ticked.size})</button>}
        </div>
        {options.length === 0 ? <p className="checklist-note empty-block">No finished course can be raised by a retake yet. Courses with a grade below A appear here.</p> : <>
          <p className="checklist-note path-hint">The ones that raise your CGPA most come first. Check with your advisor that you can retake a course.{newCredits > 0 && ` The numbers count your ${newCredits} new ${newCredits === 1 ? 'credit' : 'credits'} too.`}</p>
          <ul className="retake-list path-list">
            {visible.map(({ key, code, title, credits, grade }) => (
              <li key={key}>
                <label className={ticked.has(key) ? 'path-row picked' : 'path-row'}>
                  <input type="checkbox" checked={ticked.has(key)} onChange={() => onToggle(key)}/>
                  <span className="retake-name"><span className="course-code">{code}</span><span className="course-title">{title}</span></span>
                  <span className="retake-grade">now {grade} · {credits} cr<GainChip label="A adds" gain={gainOf(key)}/></span>
                </label>
              </li>
            ))}
          </ul>
          {options.length > firstShown && <button type="button" className="text-button path-all" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : `Show all ${options.length} courses`}</button>}
        </>}

        <h3 className="sub-title">New courses next semester <span className="chip">Optional</span></h3>
        {newCourses.length > 0 && <ul className="path-new">
          {newCourses.map(({ key, code, title, credits }) => (
            <li key={key}>
              <span><span className="course-code">{code}</span> <span className="course-title">{title}</span></span>
              <span className="path-new-credits">{credits} cr</span>
              <button type="button" className="icon-button" aria-label={`Remove ${code}`} title="Remove" onClick={() => onRemoveNew(key)}>×</button>
            </li>
          ))}
        </ul>}
        {picker}

        {picks > 0 && <button type="button" className="path-peek" onClick={() => answerRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })}>
          <span>{plural(picks, 'course')}{verdict && <> · <strong>{verdict}</strong></>}</span><span>See grades ↓</span>
        </button>}
      </section>

      <section className="panel path-answer" ref={answerRef} aria-label="What you need">
        <Answer target={target} path={path} picks={picks} courses={courses} gainOf={gainOf} onAdd={onAdd} creditsToGraduate={creditsToGraduate}
          limit={limit} inUse={inUse} hasPlan={hasPlan} onSave={onSave} showGrades={showGrades}/>
      </section>
    </div>
  );
}
