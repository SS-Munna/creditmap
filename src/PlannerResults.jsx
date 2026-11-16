import { useRef, useState } from 'react';
import { planProgress, requirementTotals } from './progress.js';

function Group({ group, rows, toggleCourse, initiallyOpen, sectionReference }) {
  const { title, rule, note, reference, earned, credits, remaining } = group;
  const ruleLabel = rule === 'all' ? 'Required' : rule === 'choose' ? 'Elective' : 'Course reference';

  return (
    <details className="course-group" open={initiallyOpen || undefined}>
      <summary>
        <span className="disclosure" aria-hidden="true"/>
        <span className="group-title">{title}</span>
        <span className="group-progress">{remaining === null ? `${earned} cr checked` : `${earned} / ${credits} cr`}</span>
      </summary>
      <div className="group-content">
        <p className="group-rule">
          <strong>{ruleLabel}{reference && !sectionReference ? ' · Published reference' : ''}</strong>
          {note ? ` — ${note}` : rule === 'all' ? ' — Complete all listed courses.' : rule === 'choose' ? ` — Complete ${credits} credits from this list.` : ''}
        </p>
        <ul className="course-list">
          {rows.map((course) => (
            <li key={course.key}>
              <label className={course.marked ? 'course-row completed-row' : 'course-row'}>
                <input type="checkbox" checked={course.marked} onChange={() => toggleCourse(course.key)}/>
                <span className="course-code">{course.code}{course.aliases?.length ? <small>{course.aliases.join(' / ')}</small> : null}</span>
                <span className="course-title">{course.title}{course.shared && <small>Shared requirement</small>}</span>
                <span className="course-credits">{course.credits} cr</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

function Records({ degree, minorCurriculum, minor, recordsRef }) {
  const sources = [...new Map(
    [...(degree.sources ?? []), ...(minorCurriculum?.sources ?? [])].map((source) => [source.url, source])
  ).values()];
  const missing = [...(degree.missing ?? []), ...(minorCurriculum?.missing ?? [])];

  return (
    <div className="records" ref={recordsRef} role="region" aria-label="Sources and missing records" tabIndex={-1}>
      {missing.length > 0 && <>
        <h3>Records still needed</h3>
        <ul>{missing.map((item) => <li key={item}>{item}</li>)}</ul>
      </>}
      {minor && <p>For a course shared by the degree and minor, use the department or Registrar’s written credit allocation or substitution approval.</p>}
      <h3>IUB sources</h3>
      {sources.length > 0 && <ul className="source-links">{sources.map(({ label, url }) => <li key={url}>
        <a href={url} target="_blank" rel="noreferrer">{label} <span aria-hidden="true">↗</span></a>
      </li>)}</ul>}
    </div>
  );
}

export default function PlannerResults({ program, term, minor, degree, minorCurriculum, checked, toggleCourse }) {
  const [view, setView] = useState('degree');
  const [query, setQuery] = useState('');
  const recordsRef = useRef(null);
  const progress = planProgress(degree, minorCurriculum, checked);
  const [degreeSection, minorSection] = progress.sections;
  const verified = requirementTotals(degreeSection.groups.filter((group) => !group.reference));
  const referenceDegree = requirementTotals(degreeSection.groups.filter((group) => group.reference));
  const minorTotals = requirementTotals(minorSection.groups);
  const hasDegreeTotal = degree.totalCredits !== undefined && degree.totalCredits !== null;
  const publishedDegreeTotal = degree.publishedTotal ?? degree.totalCredits;
  const fullDegree = hasDegreeTotal && !degree.missing?.length && !minorCurriculum?.missing?.length &&
    verified.target + minorTotals.target === degree.totalCredits && !minorSection.groups.some((group) => group.reference);
  const isPartial = !fullDegree;
  const groupList = view === 'minor' ? minorSection.groups : degreeSection.groups;
  const search = query.trim().toLowerCase();
  const compactSearch = search.replace(/\s/g, '');
  const visibleGroups = groupList.map((group) => ({
    group,
    rows: search ? group.courses.filter(({ code, title, aliases = [] }) => (
      title.toLowerCase().includes(search) || [code, ...aliases].some((entry) => entry.toLowerCase().replace(/\s/g, '').includes(compactSearch))
    )) : group.courses,
  })).filter(({ rows }) => rows.length > 0);
  const activeRecord = view === 'minor' ? minorCurriculum : degree;

  function changeView(nextView) {
    setView(nextView);
    setQuery('');
  }

  function openRecords() {
    changeView('records');
    requestAnimationFrame(() => recordsRef.current?.focus());
  }

  return (
    <>
      <header className="results-heading">
        <div>
          <h2 id="results-title">{program.name}</h2>
          <p>{term} intake{minor && ` · ${minor.name} minor`}</p>
        </div>
        <span className="coverage-label">{isPartial ? 'Partial records' : 'Curriculum matched'}</span>
      </header>

      <dl className="credit-summary" aria-live="polite">
        <div>
          <dt>Checked credits</dt>
          <dd>{progress.completedCredits}</dd>
          <dd className="metric-note">{progress.completedCount} {progress.completedCount === 1 ? 'course' : 'courses'} checked</dd>
        </div>
        <div>
          <dt>{fullDegree ? 'Degree credits left' : 'Verified credits left'}</dt>
          <dd>{verified.target ? verified.target - verified.earned + (fullDegree ? minorTotals.target - minorTotals.earned : 0) : '—'}</dd>
          <dd className="metric-note">{verified.target ? `Of ${fullDegree ? degree.totalCredits : verified.target} tracked degree credits` : publishedDegreeTotal ? `${publishedDegreeTotal} credits in IUB’s catalog` : 'Intake checklist needed'}</dd>
        </div>
        {minor && <div>
          <dt>{minorCurriculum?.scope === 'reference' ? 'Published minor credits left' : 'Minor credits left'}</dt>
          <dd>{minorTotals.target ? minorTotals.target - minorTotals.earned : '—'}</dd>
          <dd className="metric-note">{minorTotals.target ? `${minorTotals.earned} of ${minorTotals.target} credits met` : 'Minor checklist needed'}</dd>
        </div>}
      </dl>

      <div className="coverage-note">
        {isPartial && <p>The full degree total needs confirmation.{' '}
          <button type="button" className="text-button" onClick={openRecords}>See records needed</button>
        </p>}
        {progress.sharedCourses.length > 0 && <p><strong>Shared courses need confirmation.</strong> {progress.sharedCourses.map(({ code }) => code).join(', ')} count once in Checked credits and need an approved requirement assignment.</p>}
      </div>

      <nav className="view-nav" aria-label="Checklist views">
        <button type="button" aria-pressed={view === 'degree'} onClick={() => changeView('degree')}>Degree checklist</button>
        {minor && <button type="button" aria-pressed={view === 'minor'} onClick={() => changeView('minor')}>Minor checklist</button>}
        <button type="button" aria-pressed={view === 'records'} onClick={() => changeView('records')}>Sources</button>
      </nav>

      {view === 'records' ? <Records degree={degree} minorCurriculum={minorCurriculum} minor={minor} recordsRef={recordsRef}/> : (
        <div className="checklist">
          <div className="checklist-heading">
            <h3>{view === 'minor' ? minor.name : 'Degree requirements'}</h3>
            {groupList.length > 0 && <input type="search" className="course-search" aria-label="Search courses" placeholder="Find course" value={query} onChange={(event) => setQuery(event.target.value)}/>}
          </div>
          {activeRecord?.scope === 'reference' && <p className="checklist-note">Published reference · Applicability to {term} still needs confirmation.</p>}
          {view === 'degree' && referenceDegree.target > 0 && <p className="checklist-note">{referenceDegree.earned} of {referenceDegree.target} listed reference credits met.</p>}
          {activeRecord?.note && <p className="checklist-note">{activeRecord.note}</p>}
          {groupList.length === 0 && <p className="checklist-note">This checklist needs the department’s requirements for {term}. <button type="button" className="text-button" onClick={openRecords}>View sources and missing records</button></p>}
          <div role="status">
            {search && visibleGroups.length === 0 && <p className="checklist-note">No courses match “{query.trim()}”. Try a course code or part of the title.</p>}
          </div>
          <div className="course-groups" key={view}>
            {visibleGroups.map(({ group, rows }, index) => (
              <Group key={`${group.id}:${Boolean(search)}`} group={group} rows={rows} toggleCourse={toggleCourse}
                initiallyOpen={index === 0 || Boolean(search)} sectionReference={activeRecord?.scope === 'reference'}/>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
