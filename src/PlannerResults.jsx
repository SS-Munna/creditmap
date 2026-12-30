import { createContext, useContext, useMemo, useRef, useState } from 'react';
import { planProgress, leftToDo } from './progress.js';
import { formatGpa, isUnfinished } from './cgpa.js';
import { formatCode } from './import/rules.js';


// Grades on record that mean a course is not done yet (F, W, I, U, Y), by course key.
const UnfinishedContext = createContext(new Map());
const unfinishedNotes = { F: 'F on record · retake needed', W: 'Withdrawn (W) · not finished', I: 'Incomplete (I) · not finished', U: 'Unsatisfactory (U) · retake needed', Y: 'Audited (Y) · no credit' };

const shortTitle = (title) => title.split(' · ').at(-1);
const sourceList = (titles) => titles.map(shortTitle).join(', ');
const range = ({ min, max }) => (min === max ? `${min}` : `${min}–${max}`);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

// One line of progress: credits left in words, a bar, and what the figure is based on.
function ProgressRow({ label, section, empty, onExplain, note }) {
  const { done: earned, required, published, remaining, unmapped, estimate, hasTarget, pendingCredits, minorShare } = section;
  if (!hasTarget) {
    return <div className="progress-row"><div className="progress-top"><h3>{label}</h3></div><p className="progress-caption">{empty}</p></div>;
  }
  const share = required.min ? Math.min(1, earned / required.min) : 0;
  const total = range(required);
  // Some IUB totals are a range (124–125); meeting the lower end finishes the degree.
  const done = remaining.min === 0;
  const spread = remaining.max - remaining.min;
  // The parts add up to the credits left, so every credit is accounted for.
  const parts = [
    [leftToDo(section).creditsLeft, minorShare ? 'major and foundation' : 'listed below'],
    [minorShare?.left ?? 0, minorShare?.chosen ? 'minor' : `minor${section.minorOrSpecialization ? ' or specialization' : ''} (not chosen)`],
    [unmapped, 'not listed by IUB'],
  ].filter(([credits]) => credits > 0);
  const showParts = !done && (parts.length > 1 || spread > 0 || (minorShare?.left ?? 0) + unmapped > 0);
  return (
    <div className="progress-row">
      <div className="progress-top">
        <h3>{label}</h3>
        <p className="progress-left">{done ? <strong>Done ✓</strong> : <><span className="progress-about">{estimate ? 'about ' : ''}</span><strong>{range(remaining)}</strong> credits left</>}</p>
      </div>
      <div className="meter" role="img" aria-label={`${earned} of ${total} credits done`}><span style={{ width: `${share * 100}%` }}/></div>
      <p className="progress-caption">
        {earned} of {total} credits done{minorShare && (minorShare.chosen ? ', with your minor' : ', with a minor')}
        {note && <> · {note}</>}
        {!published && <> · IUB hasn’t published the total</>}
        {pendingCredits > 0 && <> · {pendingCredits} cr need approval</>}
        {estimate && <> · <button type="button" className="text-button quiet" onClick={onExplain}>Why “about”?</button></>}
      </p>
      {showParts && <p className="progress-parts">Left: {parts.map(([credits, name], index) => <span key={name}>{index > 0 && ' + '}<strong>{credits}</strong> {name}</span>)}{spread > 0 && ` + up to ${spread} more, as IUB’s total is a range`}</p>}
    </div>
  );
}

function CourseRow({ course, toggleCourse }) {
  const unfinished = useContext(UnfinishedContext).get(course.key);
  const note = !course.marked && unfinished ? unfinishedNotes[unfinished] : {
    elsewhere: `Counted in ${course.countedIn}`,
    pending: 'Counted toward your degree · needs approval to count here',
    overflow: 'Over this group’s limit · not counted here',
  }[course.status];

  return (
    <li>
      <label className={course.marked ? 'course-row completed-row' : 'course-row'}>
        <input type="checkbox" checked={course.marked} onChange={() => toggleCourse(course)}/>
        <span className="course-code">{course.code}{course.aliases?.length ? <small>also {course.aliases.join(', ')}</small> : null}</span>
        <span className="course-title">{course.title}{note && <small className={`row-note row-${!course.marked && unfinished ? 'pending' : course.status}`}>{note}</small>}</span>
        <span className="course-credits">{course.credits === 0 ? 'No credit' : `${course.credits} cr`}</span>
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
            {group.confidence === 'pattern' && <span className="chip chip-inferred" title="Rule read from IUB’s wording">Check with advisor</span>}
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
  // A course can sit in several areas; count each ticked course once.
  const marked = new Map(entry.items.flatMap((item) => item.group.courses.filter(({ marked: isMarked }) => isMarked).map((course) => [course.key, course.credits])));
  const ticked = [...marked.values()].reduce((sum, credits) => sum + credits, 0);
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

// ---- What's left -------------------------------------------------------------

function LeftItem({ item, toggleCourse }) {
  const [showAll, setShowAll] = useState(false);
  const required = item.kind === 'required';
  const rows = required || showAll ? item.courses : [];

  return (
    <li className={`left-item left-${item.kind}`}>
      <div className="left-head">
        <h4>{item.title}</h4>
        <span className="left-tags">
          {item.reference && <span className="chip chip-reference" title="From an undated or older IUB catalog">Older catalog</span>}
          {item.confidence === 'pattern' && <span className="chip chip-inferred" title="Rule read from IUB’s wording">Check with advisor</span>}
          <span className={required ? 'left-badge left-badge-required' : 'left-badge'}>
            {required ? `${plural(item.courses.length, 'course')} · ${item.creditsLeft} cr` : `Pick ${item.creditsLeft} more cr`}
          </span>
        </span>
      </div>
      {!required && item.subset && <p className="left-hint"><strong>Must include {item.subset.credits} cr from {item.subset.from.join(', ')}.</strong></p>}
      {!required && item.alsoFrom.length > 0 && <p className="left-hint">{item.courses.length ? `Extra courses from ${sourceList(item.alsoFrom)} also count here.` : `Pick from: ${sourceList(item.alsoFrom)}. Tick them in the Degree tab.`}</p>}
      {rows.length > 0 && <ul className="course-list">
        {rows.map((course) => <CourseRow key={course.key} course={course} toggleCourse={toggleCourse}/>)}
      </ul>}
      {!required && item.courses.length > 0 && (
        <button type="button" className="text-button left-more" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Hide options' : `Show ${plural(item.courses.length, 'option')}`}
        </button>
      )}
    </li>
  );
}

// IUB's total against the courses it lists, for the credits that have no course list.
const gapReason = ({ required, unmapped, minorShare }) => `IUB’s total is ${range(required)}, but the courses it lists${minorShare ? ', with the minor,' : ''} add up to ${required.min - unmapped}`;

function leftAsText(label, left, section) {
  const lines = [`${label}: ${left.creditsLeft} cr left in listed requirements`];
  const ordered = [...left.items.filter(({ kind }) => kind === 'required'), ...left.items.filter(({ kind }) => kind !== 'required')];
  for (const item of ordered) {
    if (item.kind === 'required') {
      lines.push(`- ${item.title} (required): ${item.courses.map(({ code }) => code).join(', ')}`);
    } else {
      lines.push(`- ${item.title}: pick ${item.creditsLeft} more cr${item.subset ? `, including ${item.subset.credits} cr from ${item.subset.from.join('/')}` : ''}${item.alsoFrom.length && !item.courses.length ? ` from ${sourceList(item.alsoFrom)}` : ''}`);
    }
  }
  if (section.minorShare?.left > 0 && !section.minorShare.chosen) lines.push(`- Plus ${section.minorShare.left} cr for a minor (not chosen yet)`);
  if (section.unmapped > 0) lines.push(`- Plus about ${section.unmapped} cr to ask your advisor about: ${gapReason(section)}`);
  if (left.unclear.length) lines.push(`- Not confirmed: ${left.unclear.map(({ title }) => title).join('; ')}`);
  return lines.join('\n');
}

function LeftSection({ label, section, toggleCourse, chooseMinor }) {
  const left = leftToDo(section);
  const choose = left.items.filter(({ kind }) => kind === 'choose');
  // Courses you must take come first; choices follow.
  const ordered = [...left.items.filter(({ kind }) => kind === 'required'), ...choose];
  if (!section.groups.length) {
    return <section className="left-section"><h3>{label}</h3><p className="checklist-note">IUB hasn’t published a course list for this yet, so CreditMap can’t list what’s left{label.endsWith(' minor') ? ' or tick it off. Ask your advisor for the list' : ''}.</p></section>;
  }
  return (
    <section className="left-section" aria-label={`${label}: what's left`}>
      <div className="left-section-head">
        <h3>{label}</h3>
        <p>
          {left.items.length === 0 ? 'Every listed requirement is done.' : <>
            {left.requiredCourses > 0 && <>{plural(left.requiredCourses, 'required course')}</>}
            {left.requiredCourses > 0 && choose.length > 0 && ' + '}
            {choose.length > 0 && <>{plural(choose.length, 'choice')}</>}
            {' · '}<strong>{left.creditsLeft} cr</strong> listed below{section.unmapped > 0 ? ` + about ${section.unmapped} cr not listed` : ''}
          </>}
        </p>
      </div>
      {left.items.length > 0 && <ol className="left-list">
        {ordered.map((item) => <LeftItem key={item.id} item={item} toggleCourse={toggleCourse}/>)}
      </ol>}
      {section.minorShare?.left > 0 && !section.minorShare.chosen && <p className="left-note">Plus <strong>{section.minorShare.left} cr</strong> for a minor{section.minorOrSpecialization ? ' or specialization' : ''}: IUB’s total includes it. <button type="button" className="text-button" onClick={chooseMinor}>Choose your minor</button> to see its courses.</p>}
      {section.unmapped > 0 && <p className="left-note">Plus about <strong>{section.unmapped} cr</strong> to ask your advisor about: {gapReason(section)}.</p>}
      {section.pendingCredits > 0 && <p className="left-note">{section.pendingCredits} cr already counted toward your degree also appear here; they need written approval to count twice.</p>}
      {left.unclear.length > 0 && <details className="left-note left-unclear">
        <summary>{plural(left.unclear.length, 'part')} IUB hasn’t confirmed</summary>
        <p>IUB’s page lists these courses without a rule CreditMap can count. Ask your advisor which you need:</p>
        <ul>{left.unclear.map(({ id, title, courses }) => <li key={id}><strong>{title}</strong>: {plural(courses.length, 'course')}</li>)}</ul>
      </details>}
    </section>
  );
}

// Copies text, falling back to the older copy command where the Clipboard API is blocked.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let done = false;
    try {
      done = document.execCommand('copy');
    } catch {
      done = false;
    }
    area.remove();
    return done;
  }
}

function LeftView({ degreeSection, minorSection, minor, toggleCourse, checkedCount, chooseMinor }) {
  const degreeLabel = degreeSection.minorShare ? 'Major and foundation' : 'Degree';
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState('');

  async function copyList() {
    const text = [
      ...(degreeSection.hasTarget ? [`Degree: ${degreeSection.estimate ? 'about ' : ''}${range(degreeSection.remaining)} credits left in total`] : []),
      leftAsText(degreeLabel, leftToDo(degreeSection), degreeSection),
      ...(minor ? [leftAsText(`${minor.name} minor`, leftToDo(minorSection), minorSection)] : []),
    ].join('\n\n');
    if (await copyText(text)) {
      setManual('');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      // Copying is blocked here: show the list so it can be copied by hand.
      setManual(text);
    }
  }

  return (
    <div className="left-view">
      <div className="left-toolbar">
        <p className="checklist-note">{checkedCount ? 'Everything you still need. Tick a course when you pass it.' : 'Nothing ticked yet, so this is your whole degree. Tick each course you’ve passed.'}</p>
        <button type="button" className="button-secondary" onClick={copyList}>{copied ? 'Copied ✓' : 'Copy list'}</button>
      </div>
      {manual && <div className="manual-copy">
        <label htmlFor="manual-copy">This browser blocked copying. Select the list below and copy it.</label>
        <textarea id="manual-copy" readOnly value={manual} rows={Math.min(14, manual.split('\n').length + 1)} onFocus={(event) => event.target.select()} ref={(node) => node?.select()}/>
        <button type="button" className="text-button" onClick={() => setManual('')}>Close</button>
      </div>}
      <LeftSection label={degreeLabel} section={degreeSection} toggleCourse={toggleCourse} chooseMinor={chooseMinor}/>
      {minor && <LeftSection label={`${minor.name} minor`} section={minorSection} toggleCourse={toggleCourse}/>}
    </div>
  );
}

// ---- Courses outside the checklist (for example from a previous major) --------

function OutsideCourses({ courses, removeCourse }) {
  if (!courses.length) return null;
  return (
    <section className="outside-courses" aria-labelledby="outside-title">
      <h3 id="outside-title">Your other courses <span className="chip">{courses.length}</span></h3>
      <p className="checklist-note">You ticked these elsewhere, for example under a previous major. They don’t count toward this checklist unless your department approves them, but they still count in your CGPA.</p>
      <ul className="outside-list">
        {courses.map(({ key, code, title, credits }) => (
          <li key={key}>
            <span className="course-code">{code}</span>
            <span className="course-title">{title || ''}</span>
            <span className="course-credits">{credits != null ? `${credits} cr` : ''}</span>
            <button type="button" className="icon-button" aria-label={`Remove ${code}`} title="Remove" onClick={() => removeCourse(key)}>×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Records({ degree, degreeSection, minorCurriculum, minor, recordsRef, edition, term }) {
  const { minorShare, required } = degreeSection;
  const sources = [...new Map(
    [...(degree.sources ?? []), ...(minorCurriculum?.sources ?? [])].map((source) => [source.url, source])
  ).values()];
  const missing = [...new Set([...(degree.missing ?? []), ...(minorCurriculum?.missing ?? [])])];

  return (
    <div className="records" ref={recordsRef} role="region" aria-label="Sources and missing records" tabIndex={-1}>
      <h3>How the numbers work</h3>
      {edition && <p className="records-edition">Checklist for the {term} intake: {edition}.</p>}
      <ul className="explain">
        <li><strong>“About”</strong> means an estimate: IUB hasn’t published every rule or record for your intake yet.</li>
        <li><strong>Older catalog</strong>: IUB publishes these rules without a date, so they may differ for your intake.</li>
        {minorShare && <li><strong>Your minor is part of the degree total.</strong> IUB’s {degreeSection.published ? `${range(required)} credits include` : 'program structure includes'} {minorShare.credits} for a minor{degreeSection.minorOrSpecialization ? ' or specialization' : ''}, so minor courses count toward the degree too. The minor bar shows that part on its own.</li>}
        {minor && degree.minorCredits === 0 && <li><strong>Your minor is on top of the degree total.</strong> IUB’s program structure for this degree has no minor in it.</li>}
        <li><strong>Not listed by IUB</strong>: credits in IUB’s total that no published course list accounts for.</li>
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

export default function PlannerResults({ program, term, edition, minor, degree, minorCurriculum, checked, myCourses, toggleCourse, removeCourse, cgpa, printReport, changePlan, chooseMinor, initialView }) {
  const [view, setView] = useState(() => initialView ?? (checked.length && degree.groups.length ? 'left' : 'degree'));
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  // null: the default (first unfinished group open); true or false: every group.
  const [openAll, setOpenAll] = useState(null);
  const recordsRef = useRef(null);
  const progress = useMemo(() => planProgress(degree, minorCurriculum, checked), [degree, minorCurriculum, checked]);
  const [degreeSection, minorSection] = progress.sections;
  const section = view === 'minor' ? minorSection : degreeSection;
  const activeRecord = view === 'minor' ? minorCurriculum : degree;
  const search = query.trim().toLowerCase();
  const compactSearch = search.replace(/\s/g, '');
  const narrowed = Boolean(search) || filter !== 'all';

  // Ticked courses that no group of this degree or minor lists.
  const outside = useMemo(() => {
    const listed = new Set(progress.sections.flatMap(({ groups }) => groups.flatMap(({ courses }) => courses.map(({ key }) => key))));
    return Object.entries(myCourses)
      .filter(([key]) => !listed.has(progress.identify(key)))
      .map(([key, entry]) => ({ key, code: entry.code.includes(' ') ? entry.code : formatCode(entry.code), title: entry.title, credits: entry.credits }))
      .sort((a, b) => a.code.localeCompare(b.code));
  }, [myCourses, progress]);

  const visible = section.groups
    .filter((group) => !(filter === 'remaining' && group.complete))
    .map((group) => ({
      group,
      rows: group.courses.filter((course) => {
        if (filter === 'remaining' && course.marked) return false;
        if (filter === 'done' && !course.marked) return false;
        if (!search) return true;
        return course.title.toLowerCase().includes(search)
          || [course.code, ...(course.aliases ?? [])].some((entry) => entry.toLowerCase().replace(/\s/g, '').includes(compactSearch));
      }),
    })).filter(({ group, rows }) => rows.length > 0 || (!narrowed && group.requirement && group.courses.length === 0 && group.options?.alsoCountsFrom));
  const firstOpen = visible.findIndex(({ group }) => !group.complete);
  const entries = cluster(visible.map((item, index) => ({ ...item, open: openAll ?? (narrowed || index === firstOpen) })));
  const groupKey = `${narrowed}:${openAll}`;

  function changeView(nextView) {
    setView(nextView);
    setQuery('');
    setOpenAll(null);
  }

  function openRecords() {
    changeView('records');
    requestAnimationFrame(() => recordsRef.current?.focus());
  }

  const unfinished = useMemo(() => new Map(Object.entries(myCourses)
    .filter(([, entry]) => isUnfinished(entry.grade))
    .map(([key, entry]) => [progress.identify(key), entry.grade])), [myCourses, progress]);

  const groupProps = (item) => ({ group: item.group, rows: item.rows, toggleCourse, open: item.open });

  return (
    <UnfinishedContext.Provider value={unfinished}>
      <header className="results-heading">
        <div>
          <h2 id="results-title">{program.name}</h2>
          <p>{term} intake{minor ? ` · ${minor.name} minor` : ''}{changePlan && <> · <button type="button" className="text-button" onClick={changePlan}>Change</button></>}</p>
        </div>
        <div className="results-actions">
          <button type="button" className="button-secondary" onClick={printReport}>Save PDF</button>
          <a className="button button-link" href="#/cgpa">{cgpa.cgpa !== null ? `CGPA ${formatGpa(cgpa.cgpa)}` : 'Add grades'} <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <div className="progress">
        <ProgressRow label="Degree" section={degreeSection} onExplain={openRecords} empty="IUB hasn’t published a checklist for this intake yet."/>
        {minor && <ProgressRow label={`${minor.name} minor`} section={minorSection} onExplain={openRecords} empty={`No published checklist for this minor yet.${degreeSection.minorShare ? ` Its ${degreeSection.minorShare.credits} credits are in your degree total.` : ''}`}
          note={degreeSection.minorShare ? 'part of your degree total' : degree.minorCredits === 0 ? 'on top of your degree total' : null}/>}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {`Degree: ${degreeSection.hasTarget ? `${degreeSection.estimate ? 'about ' : ''}${range(degreeSection.remaining)} credits left` : 'no checklist'}.`}
        {minor ? ` Minor: ${minorSection.hasTarget ? `${minorSection.estimate ? 'about ' : ''}${range(minorSection.remaining)} credits left` : 'no checklist'}.` : ''}
      </p>

      <nav className="view-nav" aria-label="Checklist views">
        <button type="button" aria-pressed={view === 'left'} onClick={() => changeView('left')}>What’s left</button>
        <button type="button" aria-pressed={view === 'degree'} onClick={() => changeView('degree')}>Degree</button>
        {minor && <button type="button" aria-pressed={view === 'minor'} onClick={() => changeView('minor')}>Minor</button>}
        <button type="button" aria-pressed={view === 'records'} onClick={() => changeView('records')}>Sources</button>
      </nav>

      {view === 'records' && <Records degree={degree} degreeSection={degreeSection} minorCurriculum={minorCurriculum} minor={minor} recordsRef={recordsRef} edition={edition} term={term}/>}
      {view === 'left' && <div className="checklist">
        <LeftView degreeSection={degreeSection} minorSection={minorSection} minor={minor} toggleCourse={toggleCourse} checkedCount={checked.length} chooseMinor={chooseMinor}/>
        <OutsideCourses courses={outside} removeCourse={removeCourse}/>
      </div>}
      {(view === 'degree' || view === 'minor') && (
        <div className="checklist">
          {section.groups.length > 0 && <div className="view-hint">
            <p>{checked.length ? 'Tick each course you’ve passed; untick to undo.' : <><strong>Start here:</strong> tick each course you’ve passed. Search by code to find one fast.</>}</p>
            <button type="button" className="text-button" onClick={() => setOpenAll(openAll ? false : true)}>{openAll ? 'Close all groups' : 'Open all groups'}</button>
          </div>}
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
            {narrowed && section.groups.length > 0 && visible.length === 0 && <p className="checklist-note">{search ? `No courses match “${query.trim()}”.` : filter === 'done' ? 'No courses ticked yet.' : 'Every listed requirement is done.'}</p>}
          </div>
          <div className="course-groups" key={view}>
            {entries.map((entry) => (entry.cluster ? (
              <Cluster key={`cluster:${entry.cluster}:${groupKey}`} entry={entry} open={openAll ?? narrowed}>
                {entry.items.map((item) => <Group key={`${item.group.id}:${groupKey}`} {...groupProps(item)} titleOverride={item.short}/>)}
              </Cluster>
            ) : <Group key={`${entry.group.id}:${groupKey}`} {...groupProps(entry)}/>))}
          </div>
          {view === 'degree' && <OutsideCourses courses={outside} removeCourse={removeCourse}/>}
        </div>
      )}
    </UnfinishedContext.Provider>
  );
}
