// Prints the coverage table: which majors, editions and minors have structured
// checklists, and their evidence status. Run with `npm run coverage`.
const src = new URL('../src/', import.meta.url).href;
const { schools } = await import(src + 'catalog.js');
const { minorGroupsFor } = await import(src + 'minors.js');
const { getDegree, getMinor, describeDegree, semesters } = await import(src + 'resolve.js');
const { planProgress } = await import(src + 'progress.js');
const years = Array.from({ length: new Date().getFullYear() - 1993 + 1 }, (_, i) => String(1993 + i));
const rows = []; let structured = 0;
for (const school of schools) for (const p of school.programs) {
  const eds = new Map();
  for (const y of years) for (const s of semesters) {
    const d = getDegree(p, y, s); const sec = planProgress(d, null, []).sections[0];
    const k = describeDegree(p, y, s, d) || '(no checklist)';
    if (!eds.has(k)) eds.set(k, { status: sec.status, tracked: sec.totals.tracked.target, dated: sec.totals.dated.target, total: sec.published ? (sec.published.min === sec.published.max ? sec.published.min : `${sec.published.min}–${sec.published.max}`) : '?', unmapped: sec.unmapped });
  }
  if ([...eds.values()].some(e => e.status !== 'none')) structured++;
  for (const [k, e] of eds) rows.push(`| ${p.shortName} | ${k} | ${e.status} | ${e.dated} / ${e.tracked} | ${e.total} | ${e.unmapped} |`);
}
console.log(`MAJORS: ${structured} of ${schools.flatMap(s => s.programs).length} have structured groups`);
console.log('| Major | Edition | Status | Dated / tracked cr | Published total | Not listed |\n|---|---|---|---|---|---|\n' + rows.join('\n'));
const minors = new Map();
// Minors are checked at several intakes, because imported minors follow catalog editions.
for (const school of schools) for (const p of school.programs) for (const m of minorGroupsFor(p.id).flatMap(g => g.minors)) for (const year of ['2020', '2024', String(new Date().getFullYear())]) {
  const r = getMinor(m, p, { school: school.id, semester: 'Autumn', year });
  const sec = planProgress(null, r, []).sections[1];
  const k = m.id; const v = `${sec.status} ${sec.totals.tracked.target}/${sec.published ? sec.published.min : '?'}`;
  if (!minors.has(k)) minors.set(k, new Set()); minors.get(k).add(v);
}
const withGroups = [...minors].filter(([, v]) => [...v].some(x => !x.startsWith('none')));
console.log(`\nMINORS: ${withGroups.length} of ${minors.size} have structured groups`);
for (const [k, v] of minors) console.log(`  ${k}: ${[...v].join(' | ')}`);
