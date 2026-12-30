# Maintaining CreditMap

## Setup

From the project folder on Windows:

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

- `npm test` runs the Node test suite in `tests/`. It has no extra dependencies.
- `tests/render.test.js` is the safety net for the screens. It renders the whole app on the server (through Vite, with the project’s own config) for every program, every distinct catalog edition across all intakes, and every minor, with sample courses and grades ticked: the welcome page, What’s left, the Degree, Minor and Sources tabs, the CGPA page and the PDF report. A render fails on a crash, a React warning (such as duplicate keys), a screen that stops appearing, or text showing “NaN”, “undefined”, “Infinity” or “[object Object]”. Each failure names the program, intake, minor and screen. It takes about 8 seconds.
- `npm run coverage` prints which majors, catalog editions and minors have course lists, with their evidence status.
- `npm run verify:iub` compares the hand-checked data with IUB’s published program pages (needs internet). It only reports; it changes nothing.
- `npm run import:iub` refreshes the snapshot of IUB’s published course lists in `src/data/iub/` (needs internet). Review the diff before committing.

## How the code fits together

| File | Role |
| --- | --- |
| `src/catalog.js`, `src/minors.js` | The schools, majors, catalog editions and minors offered in the form |
| `src/resolve.js` | Picks the curriculum record for a major, admission term and minor |
| `src/progress.js` | Pure progress engine: aliases, allocation, totals, evidence status, and `options.alsoCountsFrom` (a requirement that counts another group’s overflow or several course lists) |
| `src/storage.js` | Reads and validates saved data (sessionStorage, so it ends with the tab; `moveDeviceData` moves anything an older build left in localStorage into the tab and deletes it) |
| `src/PixelBuddy.jsx` | The animated logo sprite; `cheer()` triggers its thumbs-up |
| `src/Report.jsx` | The printable report; hidden on screen, shown by the print styles for “Save report (PDF)” |
| `src/cgpa.js` | Pure CGPA rules: grade points, retakes, standing, what an A in a course adds (`gainFromA`), and target paths (`pathFor`: the grades needed in the courses a student picked, or how much more is needed; `findRoutes`: suggested retakes and grades that reach a target) |
| `src/main.jsx` | Mounts the app in the page and moves old device data into the tab first |
| `src/App.jsx` | App shell: Planner/CGPA navigation (`#/` and `#/cgpa`), the plan form, the shared course record. `initialView` opens the results on a given tab, or the CGPA page on a given path (used by the render test) |
| `src/PlannerResults.jsx` | Checklist, What’s left, other courses, sources |
| `src/CgpaPage.jsx` | CGPA calculator, suggested routes and next-semester planner |
| `src/live.jsx` | Numbers that ease and glow when they change (`useTweened`, `GainChip`) |
| `src/ChoosePath.jsx` | “Choose my path”: the retake list and the answer beside it |
| `src/*-curricula.js` | Hand-checked curriculum data, transcribed from IUB sources |
| `src/data/iub/` | Generated snapshot of IUB’s published program data. Never edit by hand |
| `src/import/` | Turns the snapshot into checklists: edition dates (`editions.js`), rule reading (`rules.js`), records (`build.js`), program map (`programs.js`) |

## Data rules

- Records hold `groups`, `sources`, `missing`, and optionally `totalCredits` or `publishedTotal`.
- `scope` is the evidence level. `'dated'` means IUB dates the catalog to the student's intake. `'reference'` means it is published without an admission date. **A missing scope counts as reference.** A group's own `scope` overrides its record's.
- `rule: 'all'` = every listed course is required. `rule: 'choose'` = earn `credits` from the list. `rule: 'observed'` = courses you can tick that have no confirmed placement.
- `options.requiredFrom` + `requiredFromCredits` express a compulsory subset inside a choose group.
- **The minor is part of most degree totals.** IUB’s program-structure tables put 15 minor credits inside the total (CSC: 42 + 59 + 12 + 6 + 15 = 134). `degreeStructure` in `src/import/build.js` reads that row for the student’s intake and `getDegree` adds it as `minorCredits`; never type it in by hand. `planProgress` then counts minor credits toward the degree, so credits left = listed courses + minor + credits IUB counts but lists nowhere. CSE from Spring 2024, Biochemistry, Pharmacy and Law have no minor row, so a minor there is on top. Mathematics and Physics publish no structure table, so CreditMap makes no claim for them.
- Each checked course earns credit once. Within the degree, a course goes to the group that requires it, then to a group whose compulsory subset needs it, then to the most specific group with room. A course the degree uses is never taken by the minor; the minor shows it as awaiting approval.
- **Priority:** CSC and hand-checked records come first. An imported record is used where no hand-checked one exists, or where it is dated to the intake and the hand-checked one is only an undated reference (HRM, for example). The Environmental Management and Environmental Science minors stay hand-checked. Business-school minors use the imported version for the student’s admission-term edition and student group (BBA, outside the business school, B.Sc. Computer Science).
- **Imported rules** carry a confidence. *Clear* rules come straight from IUB’s heading. *Inferred* rules use a known IUB wording: a compulsory subset (“any one of BDS 109 …”), a credit range (counted at its minimum), a program-structure row, or a minor group worked out as the 15-credit total minus the other groups. *Rule not confirmed* tables are course lists that count no credits. Imported records always list a missing item, so they never show as Confirmed.
- A section is **Confirmed** only when every requirement group is dated, nothing is in `missing`, and the tracked credits equal a single published total. No record reaches that today.

## Refreshing curriculum data

1. Run `npm run import:iub` and review the diff in `src/data/iub/`. New courses, renamed codes and changed headings all show up there.
2. Run `npm run verify:iub`, then open the source URLs for anything it flags in the hand-checked records. Use the published page only, never the `?draft=true` API.
3. Edit hand-checked records by hand. Keep the source link, put unresolved conflicts in `missing`, and set `scope` honestly. To fix how an imported table is read, improve `src/import/rules.js` (or the clean-ups in `src/import/build.js`) and add a test with IUB’s exact heading. The December 2026 data audit and its reasoning are in `docs/data-audit-2026-12.md`.
4. Run `npm test`. The data tests check for duplicate group IDs, impossible elective targets, subsets that aren't listed, conflicting credits, alias collisions and edition boundaries. They also run every program, term and minor.
5. Run `npm run coverage` and update the summary below.

Refreshing the IUB website does not update CreditMap. The data is a snapshot until someone runs the import.

## Coverage on 2 December 2026

- **Majors:** 27 of 27 have course lists, including BBA in Supply Chain Management (from Autumn 2026). Imported checklists cover HRM (three dated curricula), Media and Communication (two dated curricula), English Literature, Biochemistry & Biotechnology, Microbiology, ETE, Global Studies and Governance, Sociology, Anthropology and Supply Chain Management.
- **Minors:** 17 of 32 have course lists. The other 15 have none, because IUB publishes no minor table for them: CEN, ETE, Mathematics, Physics, Anthropology, Global Studies (described in prose only), Computer Science, Computer Science (Big Data), the six archived computing minors, and Investment Management. Sociology’s elective table is empty on IUB’s page, so only 9 of its 15 credits are tracked.
- **Rules imported, 2 Dec 2026:** 66 imported records are in use, with 235 groups: 196 read directly from IUB’s heading, 21 inferred and 18 not confirmed. The unclear ones are mainly in Supply Chain Management’s foundation (no credits stated), ETE’s elective areas and core (69 vs 69.5), Sociology’s core (41 vs 47) and Media Curriculum 1’s alternative specializations.
- **Fully confirmed combinations:** none. Every record still lists at least one missing document.

## Verification against IUB’s published pages, 2 December 2026

`npm run verify:iub` compared 45 records with IUB’s published catalog data. Course credits matched everywhere.

**Corrected**
- Business core (Accounting, Finance, General Management, International Business, Marketing, MIS, all editions that list the core): **MGT 490 Strategic Management** replaces SCM 490 Strategic Supply Chain Management.
- CSE Curriculum 01 and 2, General Management Curriculum 1 electives: **SCM 480** Project Management replaces SCM 481.
- MIS minor for CSC students: **SCM 340** Management Science replaces MGT 340.

**Remaining differences (known source issues)**
- CSC: IUB’s semester grid lists CSC 101/101L and LFE 201, while its course list uses CSC 121. The structure says 134 credits and the grid 131. The core heading says 59 and the listed core 56. All still on the live page.
- CSE Curriculum 01: CSE 200T and 203T have no credit value. CSE 316L is listed at 3 credits, so the core rows total 71 against a 69-credit heading.
- EEE 424 and PHY 225 are listed with no credit value.
- MIS Curriculum 3 major Group A says 21 credits but lists 18.
- MIS minor: MIS 306 appears only in the Autumn 2025 edition (see below).

**Published data now imported:** the HRM curricula, the missing majors, Supply Chain Management, and edition-aware business minors listed under Coverage above. The MIS minor for CSC students now follows the student’s edition; only the Autumn 2025 edition names MIS 442 and MIS 341 as required.
