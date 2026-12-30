// The printable report (Save PDF). Hidden on screen; the print styles lay it out on A4.
// Everything comes from what the student entered in this tab.
import { gradePoint, summarize, combine, standing, formatGpa, gradeScale } from './cgpa.js';
import { leftToDo } from './progress.js';
import { formatCode } from './import/rules.js';
import { BuddySprite } from './PixelBuddy.jsx';

const displayCode = (code) => (code.includes(' ') ? code : formatCode(code));
const range = ({ min, max }) => (min === max ? `${min}` : `${min}–${max}`);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const shortTitle = (title) => title.split(' · ').at(-1);

export const reportFileName = (date = new Date()) => `CreditMap report ${date.toISOString().slice(0, 10)}`;

// Grade badges by band: A green, B soft green, C neutral, D soft amber, F amber, others outlined.
export function gradeBand(grade) {
  if (!grade) return 'none';
  if (/^A/.test(grade)) return 'a';
  if (/^B/.test(grade)) return 'b';
  if (/^C/.test(grade)) return 'c';
  if (/^D/.test(grade)) return 'd';
  if (grade === 'F') return 'f';
  return 'other';
}

function Ring({ value }) {
  const share = value === null ? 0 : Math.max(1, Math.min(100, (value / 4) * 100));
  return (
    <svg className="rp-ring" viewBox="0 0 44 44" aria-hidden="true">
      <circle className="rp-ring-track" cx="22" cy="22" r="18" pathLength="100"/>
      {value !== null && <circle className="rp-ring-fill" cx="22" cy="22" r="18" pathLength="100" strokeDasharray={`${share} 100`} transform="rotate(-90 22 22)"/>}
    </svg>
  );
}

function Progress({ label, name, section }) {
  if (!section?.hasTarget) return null;
  const { done, required, remaining, estimate } = section;
  const share = required.min ? Math.min(100, (done / required.min) * 100) : 0;
  return (
    <div className="rp-progress">
      <div className="rp-progress-top">
        <span className="rp-label">{label}</span>
        <span className="rp-progress-left"><strong>{remaining.min === 0 ? 'Done' : `${estimate ? 'about ' : ''}${range(remaining)}`}</strong>{remaining.min === 0 ? '' : ' cr left'}</span>
      </div>
      <div className="rp-bar"><span style={{ width: `${share}%` }}/></div>
      <p className="rp-small">{done} of {range(required)} credits done{name ? ` · ${name}` : ''}</p>
    </div>
  );
}

function LeftCards({ label, section }) {
  if (!section?.groups.length) return null;
  const left = leftToDo(section);
  const ordered = [...left.items.filter(({ kind }) => kind === 'required'), ...left.items.filter(({ kind }) => kind !== 'required')];
  return (
    <section className="rp-left">
      <h3>{label}<span>{[
        left.items.length ? `${left.creditsLeft} cr in listed requirements` : 'Every listed requirement is ticked',
        ...(section.minorShare?.left > 0 && !section.minorShare.chosen ? [`${section.minorShare.left} cr for a minor, not chosen yet`] : []),
        ...(section.unmapped > 0 ? [`about ${section.unmapped} cr not listed by IUB`] : []),
      ].join(' + ')}</span></h3>
      <div className="rp-cards">
        {ordered.map((item) => {
          const required = item.kind === 'required';
          const options = item.courses.length ? item.courses : [];
          const shown = required ? options : options.slice(0, 14);
          const sources = item.alsoFrom ?? [];
          return (
            <div key={item.id} className="rp-card">
              <div className="rp-card-head">
                <strong>{item.title}</strong>
                <span className={required ? 'rp-badge rp-badge-required' : 'rp-badge'}>{required ? `${plural(item.courses.length, 'course')} · ${item.creditsLeft} cr` : `Pick ${item.creditsLeft} cr`}</span>
              </div>
              {item.subset && <p className="rp-small rp-warn">Must include {item.subset.credits} cr from {item.subset.from.join(', ')}</p>}
              {!options.length && sources.length > 0 && <p className="rp-small">From: {sources.map(shortTitle).join(', ')}</p>}
              {options.length > 0 && sources.length > 0 && <p className="rp-small">Extra courses from {sources.map(shortTitle).join(', ')} also count</p>}
              {shown.length > 0 && <p className="rp-codes">{shown.map(({ code }) => <span key={code}>{code}</span>)}{options.length > shown.length && <em>+{options.length - shown.length} more</em>}</p>}
            </div>
          );
        })}
      </div>
      {left.unclear.length > 0 && <p className="rp-small rp-note">Not confirmed by IUB yet: {left.unclear.map(({ title }) => title).join('; ')}.</p>}
    </section>
  );
}

export default function Report({ program, term, edition, minor, sections, myCourses, planned, courseIndex, identify, target, iras }) {
  const rows = Object.entries(myCourses).map(([key, entry]) => {
    const info = courseIndex.get(identify(key));
    return { key, code: displayCode(entry.code), title: entry.title ?? info?.title ?? '', credits: entry.credits ?? info?.credits ?? 3, grade: entry.grade ?? '' };
  }).sort((a, b) => a.code.localeCompare(b.code));
  const plannedRows = Object.entries(planned).map(([key, entry]) => ({
    key, code: displayCode(entry.code), title: entry.title ?? courseIndex.get(identify(key))?.title ?? '', credits: entry.credits ?? 3, grade: entry.grade ?? '', retakeOf: myCourses[key]?.grade ?? null,
  }));
  const now = summarize(rows);
  const state = standing(now.cgpa);
  const plannedGraded = plannedRows.filter(({ grade }) => grade);
  const semester = summarize(plannedGraded);
  const after = summarize(combine(rows, plannedGraded));
  const [degreeSection, minorSection] = sections ?? [];
  const made = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const targetValue = Number(target);
  const hasTarget = target && Number.isFinite(targetValue) && targetValue > 0 && targetValue <= 4;
  const ungraded = rows.filter(({ grade }) => !grade).length;
  const hasTitles = rows.some(({ title }) => title);
  const hasLeft = degreeSection?.groups.length > 0 || (minor && minorSection?.groups.length > 0);

  return (
    <article className="print-report" aria-label="Printable report">
      <header className="rp-head">
        <div className="rp-brand">
          <span className="rp-logo"><BuddySprite className="rp-sprite"/></span>
          <span className="rp-wordmark">Credit<span>Map</span></span>
        </div>
        <div className="rp-head-right">
          <span className="rp-kicker">Academic progress report</span>
          <span className="rp-small">Made {made}</span>
        </div>
      </header>

      <section className="rp-student">
        <h1>{program ? program.name : 'Grades and CGPA'}</h1>
        {program && <p>{term} intake{minor ? ` · ${minor.name} minor` : ''}</p>}
        {edition && <p className="rp-small">Checklist: {edition}</p>}
      </section>

      <section className="rp-summary">
        <div className="rp-cgpa">
          <Ring value={now.cgpa}/>
          <div>
            <span className="rp-label">CGPA</span>
            <strong className="rp-big">{formatGpa(now.cgpa)}<span> / 4.00</span></strong>
            {state && <span className={`rp-standing rp-tone-${state.tone}`}>{state.label}</span>}
          </div>
        </div>
        <div className="rp-stat">
          <span className="rp-label">Credits earned</span>
          <strong className="rp-mid">{now.earned}</strong>
          <span className="rp-small">{now.gpaCredits} counted in the CGPA</span>
          {iras && <span className="rp-small">iRAS shows {iras}</span>}
        </div>
        <div className="rp-progresses">
          <Progress label={degreeSection?.minorShare ? 'Degree, with minor' : 'Degree'} section={degreeSection}/>
          {minor && <Progress label="Minor" name={minor.name} section={minorSection}/>}
          {!degreeSection?.hasTarget && <p className="rp-small">Choose a program in CreditMap to see degree progress.</p>}
        </div>
      </section>

      <section className="rp-section">
        <h2>Courses and grades<span>{plural(rows.length, 'course')}{ungraded ? ` · ${ungraded} without a grade` : ''}</span></h2>
        {rows.length === 0 ? <p className="rp-small">No courses entered.</p> : (
          <table className="rp-table">
            <thead><tr><th>Course</th>{hasTitles && <th>Title</th>}<th className="num">Credits</th><th className="center">Grade</th><th className="num">Points</th></tr></thead>
            <tbody>
              {rows.map(({ key, code, title, credits, grade }) => (
                <tr key={key}>
                  <td className="code">{code}</td>
                  {hasTitles && <td>{title}</td>}
                  <td className="num">{credits}</td>
                  <td className="center"><span className={`rp-grade rp-grade-${gradeBand(grade)}`}>{grade || '—'}</span></td>
                  <td className="num">{gradePoint(grade) !== null && credits > 0 ? (gradePoint(grade) * credits).toFixed(1) : '—'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={hasTitles ? 2 : 1}>CGPA = {now.quality.toFixed(1)} quality points ÷ {now.gpaCredits} credits = <strong>{formatGpa(now.cgpa)}</strong></td><td className="num">{now.gpaCredits}</td><td/><td className="num">{now.quality.toFixed(1)}</td></tr></tfoot>
          </table>
        )}
      </section>

      {plannedRows.length > 0 && (
        <section className="rp-section rp-keep">
          <h2>Next semester plan<span>{plural(plannedRows.length, 'course')}</span></h2>
          <div className="rp-plan">
            <table className="rp-table">
              <thead><tr><th>Course</th><th>Title</th><th className="num">Credits</th><th className="center">Expected</th></tr></thead>
              <tbody>
                {plannedRows.map(({ key, code, title, credits, grade, retakeOf }) => (
                  <tr key={key}>
                    <td className="code">{code}</td>
                    <td>{title}{retakeOf && <span className="rp-retake">retake, replaces {retakeOf}</span>}</td>
                    <td className="num">{credits}</td>
                    <td className="center"><span className={`rp-grade rp-grade-${gradeBand(grade)}`}>{grade || '—'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="rp-plan-stats">
              <div><span className="rp-label">Semester GPA</span><strong className="rp-mid">{formatGpa(semester.cgpa)}</strong></div>
              <div><span className="rp-label">CGPA after</span><strong className="rp-mid">{formatGpa(after.cgpa)}</strong></div>
              {hasTarget && <div>
                <span className="rp-label">Target</span>
                <strong className="rp-mid">{targetValue.toFixed(2)}</strong>
                {after.cgpa !== null && <span className={after.cgpa >= targetValue ? 'rp-standing rp-tone-good' : 'rp-standing rp-tone-warn'}>{after.cgpa >= targetValue ? 'Met' : 'Not met yet'}</span>}
              </div>}
            </div>
          </div>
        </section>
      )}

      {hasLeft && (
        <section className="rp-section">
          <h2>What’s left</h2>
          <LeftCards label={degreeSection.minorShare ? 'Major and foundation' : 'Degree'} section={degreeSection}/>
          {minor && <LeftCards label={`${minor.name} minor`} section={minorSection}/>}
        </section>
      )}

      <section className="rp-notes rp-keep">
        <div>
          <span className="rp-label">IUB grading scale</span>
          <p className="rp-scale">{gradeScale.map(([grade, points]) => <span key={grade}><b>{grade}</b> {points.toFixed(2)}</span>)}</p>
        </div>
        <p className="rp-small">Only the latest grade of a retaken course counts. W, I, P, S, U and Y are left out of the CGPA. Course lists come from IUB’s published curricula; figures marked “about” are estimates.</p>
        <p className="rp-small"><strong>Unofficial.</strong> Made with CreditMap from the student’s own entries. iRAS and the IUB Registrar hold the official record.</p>
      </section>
    </article>
  );
}
