import { useMemo, useRef, useState } from 'react';
import { planProgress } from './progress.js';

const statusLabels = {
  verified: 'Confirmed',
  partial: 'Partly confirmed',
  reference: 'Reference',
  listed: 'Course list only',
  none: 'No checklist yet',
};

const range = ({ min, max }) => (min === max ? `${min}` : `${min}–${max}`);

function SummaryCard({ label, section, empty }) {
  const { totals, published, remaining, unmapped, status, estimate, hasTarget, pendingCredits } = section;
  const denominator = published?.min ?? totals.tracked.target;
  const share = denominator ? Math.min(1, totals.tracked.earned / denominator) : 0;

  return (
    <div className="summary-card">
      <div className="summary-top">
        <h3>{label}</h3>
        <span className={`status status-${status}`}>{statusLabels[status]}</span>
      </div>
      {hasTarget ? <>
        <p className="summary-figure">
          {estimate && <span className="approx" title="Estimate">≈</span>}{range(remaining)}<span className="unit"> cr left</span>
        </p>
        <div className="meter" role="img" aria-label={`${totals.tracked.earned} of ${published ? range(published) : totals.tracked.target} credits met`}>
          <span style={{ width: `${share * 100}%` }}/>
        </div>
        <p className="summary-caption">
          {totals.tracked.earned} of {published ? range(published) : `${totals.tracked.target} listed`} cr met
          {unmapped > 0 && <> · <span className="caption-warn">{unmapped} cr not listed yet</span></>}
          {!published && <> · <span className="caption-warn">IUB total not published</span></>}
          {pendingCredits > 0 && <> · {pendingCredits} cr awaiting approval</>}
        </p>
      </> : <p className="summary-caption summary-empty">{empty}</p>}
    </div>
  );
}

function CourseRow({ course, toggleCourse }) {
  const note = {
    elsewhere: `Counted in ${course.countedIn}`,
    pending: 'Counted toward your degree · needs approval to count here',
    overflow: 'Over this group’s limit · not counted here',
  }[course.status];

  return (
    <li>
      <label className={course.marked ? 'course-row completed-row' : 'course-row'}>
        <input type="checkbox" checked={course.marked} onChange={() => toggleCourse(course.key)}/>
        <span className="course-code">{course.code}{course.aliases?.length ? <small>also {course.aliases.join(', ')}</small> : null}</span>
        <span className="course-title">{course.title}{note && <small className={`row-note row-${course.status}`}>{note}</small>}</span>
        <span className="course-credits">{course.credits} cr</span>
      </label>
    </li>
  );
}

function ruleChip(group) {
  if (group.rule === 'all') return 'Required';
  if (group.rule === 'choose') return `Choose ${group.credits} cr`;
  return 'Course list';
}

function Group({ group, rows, toggleCourse, open, titleOverride }) {
  const { note, earned, credits, remaining, complete, reference } = group;
  const share = credits ? Math.min(1, earned / credits) : 0;
  // Open state is set once; afterwards the student controls it.
  const [initiallyOpen] = useState(open);

  return (
    <details className={complete ? 'course-group group-complete' : 'course-group'} open={initiallyOpen || undefined}>
      <summary>
        <span className="disclosure" aria-hidden="true"/>
        <span className="group-title">
          {titleOverride ?? group.title}
          <span className="chips">
            <span className={`chip chip-${group.rule}`}>{ruleChip(group)}</span>
            {reference && group.rule !== 'observed' && <span className="chip chip-reference">Reference</span>}
            {group.confidence === 'pattern' && <span className="chip chip-inferred" title="Rule read from IUB’s wording">Inferred</span>}
            {group.confidence === 'unclear' && <span className="chip chip-reference" title="IUB’s page doesn’t state a countable rule">Rule not confirmed</span>}
          </span>
        </span>
        {remaining === null ? <span className="group-progress">{earned ? `${earned} cr ticked` : ''}</span> : (
          <span className="group-progress">
            {complete && <span className="done-mark" aria-hidden="true">✓</span>}
            <span className="mini-meter" aria-hidden="true"><span style={{ width: `${share * 100}%` }}/></span>
            <span>{earned}/{credits}<span className="visually-hidden"> credits{complete ? ', complete' : ''}</span></span>
          </span>
        )}
      </summary>
      <div className="group-content">
        {note && <p className="group-note">{note}</p>}
        {group.subsetShortfall > 0 && earned > 0 && <p className="group-note group-warn">Still needs {group.subsetShortfall} cr from: {group.options.requiredFrom.join(', ')}.</p>}
        <ul className="course-list">
          {rows.map((course) => <CourseRow key={course.key} course={course} toggleCourse={toggleCourse}/>)}
        </ul>
      </div>
    </details>
  );
}

function Cluster({ entry, open, children }) {
  const [initiallyOpen] = useState(open);
  const ticked = entry.items.reduce((sum, item) => sum + item.group.earned, 0);
  return (
    <details className="course-cluster" open={initiallyOpen || undefined}>
      <summary>
        <span className="disclosure" aria-hidden="true"/>
        <span className="group-title">{entry.cluster}<span className="chips"><span className="chip">{entry.items.length} areas</span></span></span>
        <span className="group-progress">{ticked ? `${ticked} cr ticked` : ''}</span>
      </summary>
      <div className="cluster-content">{children}</div>
    </details>
  );
}

// Consecutive groups titled "Area · Topic" are shown together under "Area".
function cluster(items) {
  const output = [];
  for (const item of items) {
    const [prefix, ...rest] = item.group.title.split(' · ');
    const last = output.at(-1);
    if (rest.length && last?.cluster === prefix) last.items.push({ ...item, short: rest.join(' · ') });
    else if (rest.length) output.push({ cluster: prefix, items: [{ ...item, short: rest.join(' · ') }] });
    else output.push(item);
  }
  return output.map((entry) => (entry.cluster && entry.items.length === 1 ? entry.items[0] : entry));
}

function Records({ degree, minorCurriculum, minor, recordsRef }) {
  const sources = [...new Map(
    [...(degree.sources ?? []), ...(minorCurriculum?.sources ?? [])].map((source) => [source.url, source])
  ).values()];
  const missing = [...new Set([...(degree.missing ?? []), ...(minorCurriculum?.missing ?? [])])];

  return (
    <div className="records" ref={recordsRef} role="region" aria-label="Sources and missing records" tabIndex={-1}>
      <h3>How the numbers work</h3>
      <ul className="explain">
        <li><strong>≈</strong> means an estimate: IUB hasn’t published every rule or record for your plan yet.</li>
        <li><strong>Partly confirmed</strong>: some rules come from the IUB catalog dated to your intake.</li>
        <li><strong>Reference</strong>: IUB publishes these rules without an admission date.</li>
        <li><strong>Not listed yet</strong>: credits in IUB’s total that have no course list here.</li>
        <li>Each course counts once. {minor ? 'A course in both your degree and minor counts toward the degree; the minor needs written approval from your department or the Registrar.' : ''}</li>
      </ul>
      {missing.length > 0 && <>
        <h3>Records still needed</h3>
        <ul>{missing.map((item) => <li key={item}>{item}</li>)}</ul>
      </>}
      {sources.length > 0 && <>
        <h3>IUB sources</h3>
        <ul className="source-links">{sources.map(({ label, url }) => <li key={url}>
          <a href={url} target="_blank" rel="noreferrer">{label} <span aria-hidden="true">↗</span></a>
        </li>)}</ul>
      </>}
    </div>
  );
}

export default function PlannerResults({ program, term, edition, minor, degree, minorCurriculum, checked, toggleCourse, clearChecks }) {
  const [view, setView] = useState('degree');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const recordsRef = useRef(null);
  const progress = useMemo(() => planProgress(degree, minorCurriculum, checked), [degree, minorCurriculum, checked]);
  const [degreeSection, minorSection] = progress.sections;
  const section = view === 'minor' ? minorSection : degreeSection;
  const activeRecord = view === 'minor' ? minorCurriculum : degree;
  const search = query.trim().toLowerCase();
  const compactSearch = search.replace(/\s/g, '');
  const narrowed = Boolean(search) || filter !== 'all';
  const missingCount = new Set([...(degree.missing ?? []), ...(minorCurriculum?.missing ?? [])]).size;

  const visible = section.groups.map((group) => ({
    group,
    rows: group.courses.filter((course) => {
      if (filter === 'remaining' && course.marked) return false;
      if (filter === 'done' && !course.marked) return false;
      if (!search) return true;
      return course.title.toLowerCase().includes(search)
        || [course.code, ...(course.aliases ?? [])].some((entry) => entry.toLowerCase().replace(/\s/g, '').includes(compactSearch));
    }),
  })).filter(({ rows }) => rows.length > 0);
  const firstOpen = visible.findIndex(({ group }) => !group.complete);
  const entries = cluster(visible.map((item, index) => ({ ...item, open: narrowed || index === firstOpen })));

  function changeView(nextView) {
    setView(nextView);
    setQuery('');
  }

  function openRecords() {
    changeView('records');
    requestAnimationFrame(() => recordsRef.current?.focus());
  }

  function confirmClear() {
    if (window.confirm('Clear every ticked course for this major and intake?')) clearChecks();
  }

  const groupProps = (item) => ({ group: item.group, rows: item.rows, toggleCourse, open: item.open });

  return (
    <>
      <header className="results-heading">
        <h2 id="results-title">{program.name}</h2>
        <p>{term} intake{edition && <span className="edition"> · {edition}</span>}</p>
      </header>

      <div className="summary">
        <SummaryCard label="Degree" section={degreeSection} empty="IUB hasn’t published a checklist for this intake yet."/>
        {minor && <SummaryCard label={`${minor.name} minor`} section={minorSection} empty="No published checklist for this minor yet."/>}
      </div>
      <p className="summary-foot">
        <span>{progress.completedCount} {progress.completedCount === 1 ? 'course' : 'courses'} ticked · {progress.completedCredits} cr</span>
        <button type="button" className="text-button" onClick={openRecords}>How these numbers work</button>
      </p>
      <p className="visually-hidden" aria-live="polite">
        {`Degree: ${degreeSection.hasTarget ? `${degreeSection.estimate ? 'about ' : ''}${range(degreeSection.remaining)} credits left` : 'no checklist'}.`}
        {minor ? ` Minor: ${minorSection.hasTarget ? `${minorSection.estimate ? 'about ' : ''}${range(minorSection.remaining)} credits left` : 'no checklist'}.` : ''}
      </p>

      <nav className="view-nav" aria-label="Checklist views">
        <button type="button" aria-pressed={view === 'degree'} onClick={() => changeView('degree')}>Degree</button>
        {minor && <button type="button" aria-pressed={view === 'minor'} onClick={() => changeView('minor')}>Minor</button>}
        <button type="button" aria-pressed={view === 'records'} onClick={() => changeView('records')}>
          Sources{missingCount > 0 && <span className="count" aria-label={`, ${missingCount} records missing`}>{missingCount}</span>}
        </button>
      </nav>

      {view === 'records' ? <Records degree={degree} minorCurriculum={minorCurriculum} minor={minor} recordsRef={recordsRef}/> : (
        <div className="checklist">
          {section.groups.length > 0 && <div className="checklist-tools">
            <input type="search" className="course-search" aria-label="Search courses" placeholder="Find a course" value={query} onChange={(event) => setQuery(event.target.value)}/>
            <div className="segmented" role="group" aria-label="Show courses">
              {[['all', 'All'], ['remaining', 'Left'], ['done', 'Done']].map(([value, label]) => (
                <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
              ))}
            </div>
          </div>}
          {activeRecord?.note && <details className="checklist-note-toggle"><summary>About this checklist</summary><p>{activeRecord.note}</p></details>}
          {section.groups.length === 0 && <p className="checklist-note">IUB hasn’t published the course list for this {view === 'minor' ? 'minor' : 'intake'} yet. <button type="button" className="text-button" onClick={openRecords}>See what’s missing</button></p>}
          <div role="status">
            {narrowed && section.groups.length > 0 && visible.length === 0 && <p className="checklist-note">{search ? `No courses match “${query.trim()}”.` : filter === 'done' ? 'No courses ticked yet.' : 'Every listed course is ticked.'}</p>}
          </div>
          <div className="course-groups" key={view}>
            {entries.map((entry) => (entry.cluster ? (
              <Cluster key={`cluster:${entry.cluster}:${narrowed}`} entry={entry} open={narrowed}>
                {entry.items.map((item) => <Group key={`${item.group.id}:${narrowed}`} {...groupProps(item)} titleOverride={item.short}/>)}
              </Cluster>
            ) : <Group key={`${entry.group.id}:${narrowed}`} {...groupProps(entry)}/>))}
          </div>
          {checked.length > 0 && <p className="checklist-end"><button type="button" className="text-button quiet" onClick={confirmClear}>Clear all ticks</button></p>}
        </div>
      )}
    </>
  );
}
