// A one-page-style progress report, shown only when printing or saving as PDF.
// Everything comes from what the student entered in this tab.
import { gradePoint, summarize, combine, standing, formatGpa } from './cgpa.js';
import { leftToDo } from './progress.js';
import { formatCode } from './import/rules.js';

const displayCode = (code) => (code.includes(' ') ? code : formatCode(code));
const range = ({ min, max }) => (min === max ? `${min}` : `${min}–${max}`);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const reportFileName = (date = new Date()) => `CreditMap report ${date.toISOString().slice(0, 10)}`;

function LeftList({ label, section }) {
  if (!section?.groups.length) return null;
  const left = leftToDo(section);
  const required = left.items.filter(({ kind }) => kind === 'required');
  const choose = left.items.filter(({ kind }) => kind !== 'required');
  return (
    <section className="report-left">
      <h3>{label} <span>{left.requiredCourses ? `${plural(left.requiredCourses, 'required course')} + ` : ''}{plural(choose.length, 'choice')} · {left.creditsLeft} cr in listed requirements</span></h3>
      {left.items.length === 0 && <p>Every listed requirement is ticked.</p>}
      <ul>
        {required.map((item) => (
          <li key={item.id}><strong>{item.title}</strong> ({plural(item.courses.length, 'course')}, {item.creditsLeft} cr): {item.courses.map(({ code }) => code).join(', ')}</li>
        ))}
        {choose.map((item) => (
          <li key={item.id}><strong>{item.title}</strong>: pick {item.creditsLeft} more cr
            {item.subset ? `, including ${item.subset.credits} cr from ${item.subset.from.join('/')}` : ''}
            {item.courses.length === 0 && item.alsoFrom.length > 0 && <> from {item.alsoFrom.map((title) => title.split(' · ').at(-1)).join(', ')}</>}
            {item.courses.length > 0 && <> from {item.courses.length > 12 ? `${plural(item.courses.length, 'option')}, e.g. ${item.courses.slice(0, 8).map(({ code }) => code).join(', ')}…` : item.courses.map(({ code }) => code).join(', ')}</>}
          </li>
        ))}
        {section.unmapped > 0 && <li>Plus about {section.unmapped} cr IUB lists without a course list.</li>}
        {left.unclear.length > 0 && <li>Not confirmed: {left.unclear.map(({ title }) => title).join('; ')}.</li>}
      </ul>
    </section>
  );
}

export default function Report({ program, term, edition, minor, sections, myCourses, planned, courseIndex, identify, target, iras }) {
  const rows = Object.entries(myCourses).map(([key, entry]) => {
    const info = courseIndex.get(identify(key));
    return { key, code: displayCode(entry.code), title: entry.title ?? info?.title ?? '', credits: entry.credits ?? info?.credits ?? 3, grade: entry.grade ?? '' };
  }).sort((a, b) => a.code.localeCompare(b.code));
  const plannedRows = Object.entries(planned).map(([key, entry]) => ({
    key, code: displayCode(entry.code), title: entry.title ?? '', credits: entry.credits ?? 3, grade: entry.grade ?? '', retakeOf: myCourses[key]?.grade ?? null,
  }));
  const now = summarize(rows);
  const state = standing(now.cgpa);
  const plannedGraded = plannedRows.filter(({ grade }) => grade);
  const semester = summarize(plannedGraded);
  const after = summarize(combine(rows, plannedGraded));
  const [degreeSection, minorSection] = sections ?? [];
  const made = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const targetValue = Number(target);

  return (
    <article className="print-report" aria-label="Printable report">
      <header className="report-head">
        <div>
          <p className="report-brand">Credit<span>Map</span></p>
          <h1>Academic progress report</h1>
        </div>
        <p className="report-date">Made {made}</p>
      </header>
      <p className="report-disclaimer">Unofficial summary of what the student entered in CreditMap. iRAS and the IUB Registrar hold the official record.</p>

      {program && <p className="report-plan"><strong>{program.name}</strong> · {term} intake{minor ? ` · ${minor.name} minor` : ''}{edition ? ` · ${edition}` : ''}</p>}

      <div className="report-stats">
        <div><span>CGPA</span><strong>{formatGpa(now.cgpa)}</strong><small>{now.gpaCredits} credits counted</small></div>
        <div><span>Credits earned</span><strong>{now.earned}</strong><small>passed, including P and S</small></div>
        <div><span>Standing</span><strong className="report-word">{state?.label ?? '—'}</strong><small>{iras ? `iRAS shows ${iras}` : 'needs 2.00 to graduate'}</small></div>
        {degreeSection?.hasTarget && <div><span>Degree left</span><strong>{degreeSection.estimate ? '≈' : ''}{range(degreeSection.remaining)}</strong><small>credits</small></div>}
        {minor && minorSection?.hasTarget && <div><span>Minor left</span><strong>{minorSection.estimate ? '≈' : ''}{range(minorSection.remaining)}</strong><small>credits</small></div>}
      </div>

      <h2>Courses and grades <span>{plural(rows.length, 'course')}</span></h2>
      {rows.length === 0 ? <p>No courses entered.</p> : (
        <table className="report-table">
          <thead><tr><th>Course</th><th>Title</th><th className="num">Credits</th><th>Grade</th><th className="num">Points</th></tr></thead>
          <tbody>
            {rows.map(({ key, code, title, credits, grade }) => (
              <tr key={key}>
                <td className="code">{code}</td><td>{title}</td><td className="num">{credits}</td><td>{grade || '—'}</td>
                <td className="num">{gradePoint(grade) !== null && credits > 0 ? (gradePoint(grade) * credits).toFixed(1) : '—'}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan={2}>CGPA = {now.quality.toFixed(1)} quality points ÷ {now.gpaCredits} credits</td><td className="num">{now.gpaCredits}</td><td/><td className="num">{now.quality.toFixed(1)}</td></tr></tfoot>
        </table>
      )}

      {plannedRows.length > 0 && <>
        <h2>Next semester plan <span>{plural(plannedRows.length, 'course')}</span></h2>
        <table className="report-table">
          <thead><tr><th>Course</th><th>Title</th><th className="num">Credits</th><th>Expected</th><th/></tr></thead>
          <tbody>
            {plannedRows.map(({ key, code, title, credits, grade, retakeOf }) => (
              <tr key={key}><td className="code">{code}</td><td>{title}</td><td className="num">{credits}</td><td>{grade || '—'}</td><td>{retakeOf ? `Retake, replaces ${retakeOf}` : ''}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="report-line">
          Semester GPA <strong>{formatGpa(semester.cgpa)}</strong> · CGPA after <strong>{formatGpa(after.cgpa)}</strong>
          {target && Number.isFinite(targetValue) && targetValue > 0 && targetValue <= 4 ? <> · Target <strong>{targetValue.toFixed(2)}</strong>{after.cgpa !== null ? (after.cgpa >= targetValue ? ' (met)' : ' (not met)') : ''}</> : null}
        </p>
      </>}

      {(degreeSection?.groups.length > 0 || (minor && minorSection?.groups.length > 0)) && <>
        <h2>What’s left</h2>
        <LeftList label="Degree" section={degreeSection}/>
        {minor && <LeftList label={`${minor.name} minor`} section={minorSection}/>}
      </>}

      <footer className="report-foot">
        Grades: A 4.00 · A- 3.70 · B+ 3.30 · B 3.00 · B- 2.70 · C+ 2.30 · C 2.00 · C- 1.70 · D+ 1.30 · D 1.00 · F 0.00 (IUB Uniform Grading System).
        Only the latest grade of a retaken course counts. W, I, P, S, U and Y are left out of the CGPA.
        Course lists come from IUB’s published curricula and may be estimates.
      </footer>
    </article>
  );
}
