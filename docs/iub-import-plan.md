# Plan: importing IUB's published course lists

Status: **built 2 December 2026** with the recommended choices. Phases 1–3 and 5 are done. Phase 4 is done for the repeating patterns, and the hand-fix order starts with programs that have no hand-checked record (HRM, Supply Chain Management, Media). Results: 27 of 27 majors and 17 of 32 minors have course lists; see MAINTAINING.md.

## Why

IUB's public program pages load structured course data, published for 27 undergraduate programs. CreditMap hand-copies only part of it. On 2 December 2026 IUB had published course lists that CreditMap doesn't use for:
- HRM's three dated curricula;
- Media and Communication, English Literature, Biochemistry & Biotechnology, Microbiology, ETE, Global Studies and Governance, Sociology and Anthropology;
- the new BBA in Supply Chain Management;
- every edition of the business minors.

## What the data looks like (measured 2 Dec 2026)

| | |
| --- | --- |
| Programs | 27, with 44 catalog editions |
| Editions dated in their label | 28 (for example "From Spring 2023 to Summer 2025") |
| Editions with no date | 16 (for example "Curriculum 1") |
| Course tables | 606 |
| Tables whose heading states the rule clearly | 478 (79%): 272 "all required", 206 "choose N credits" |
| Tables needing a pattern or a hand fix | 120 (20%) |
| Empty tables | 8 |
| Course rows | 4,139 |
| Size of all course data | about 240 KB (the app bundle is about 400 KB now) |

The 120 unclear tables mostly repeat a few patterns:
- **Compulsory subset:** "any one of BDS 109, BPH 101, NCH 101, BLA 101 is mandatory, plus one other".
- **Named required course:** "ECN 201 mandatory for BBA students" inside a 6-credit social science table.
- **Credit range:** natural sciences "6–7 credits".
- **Rule in the section title:** minor "Group A" tables state their credits in the section title, not the table heading.
- **Missing credit values:** tutorials and seminars with no credit value (CSE 200T, EEE 424, PHY 225).
- **Heading and list disagree:** for example MIS Group A says 21 credits but lists 18.

## How it would work

1. **A snapshot, not a live connection.** `npm run import:iub` reads IUB's *published* program data (never `?draft=true`). It writes one tidy file per program to `data/iub/<program>.json`, holding the editions, dates, tables, courses, source page and fetch date. These files are committed, so every IUB change shows up as a reviewable diff. The app itself never contacts IUB, so it keeps working if IUB's site is down or changes.
2. **A rule reader** (`src/import/rules.js`, pure and tested) turns each table into a requirement group with a confidence level:
   - **clear:** "all required" or "choose N credits" taken directly from the heading;
   - **pattern:** compulsory subsets, named required courses, credit ranges (counted at the minimum, with the range shown);
   - **unclear:** shown as a *course list only*. Students can still tick the courses, but they don't count toward a credit figure until a person checks the rule.
3. **Hand fixes** (`src/import/overrides.js`) record a person's decision for an unclear table. Each fix is keyed by program, edition and table heading, cites the source, and gives the reason.
4. **Editions** are dated from their labels ("From", "Since", "Till", "Until", "to", "onward"). An open end is closed by the next edition. For example, Marketing Curriculum 2 says "From Spring 2023" and ends Summer 2025 because Curriculum 3 starts in Autumn 2025. Undated editions stay labelled *Reference*.
5. **Minors** are imported for each edition and each student group IUB publishes: BBA students, non-BBA or "B.Sc. Economics & other than Business School", and B.Sc. Computer Science. The app picks the version for the student's admission term and school.
6. **Hand-checked records keep priority** where they exist, such as your CSC Autumn 2021 record with its Green Book evidence and the environmental minors. Imported records fill the gaps. `npm run verify:iub` keeps checking both.
7. **The form** gains Supply Chain Management (from Autumn 2026), and the HRM and Media editions. Edition lists come from the snapshot instead of being typed into `catalog.js`.
8. **On screen:** imported groups show a small "Rule from IUB heading" note; unclear ones show "Rule not confirmed". The Sources tab names the IUB page and the date it was checked.
9. **Size:** start by bundling everything (estimated +35 KB gzipped). If a phone measurement shows a slowdown, load each program's data only when it's picked.

## Tests

- The rule reader is tested against real IUB headings, including every pattern above.
- The existing data checks and the all-program, all-term sweep run over imported records automatically.
- The hand-checked records must stay byte-for-byte unchanged by the import.
- A guard fails the import if it ever requests draft data.

## Phases

1. **Importer, snapshot, rule reader and tests.** No visible change.
2. **Fill the major gaps:** HRM, Media and Communication, English Literature, Supply Chain Management, Biochemistry & Biotechnology, Microbiology, ETE, Global Studies and Governance, Sociology, Anthropology.
3. **Edition-aware business minors** (Accounting, Economics, Finance, General Management, HRM, International Business, Marketing, MIS, Supply Chain Management).
4. **Work through the unclear tables** with hand fixes, starting with the programs that have the most students. Then compare imported and hand-checked records where both exist.
5. **Update the coverage table, MAINTAINING.md and DESIGN.md.**

Expected result: course lists for **27 of 27** majors (up from 18 of 26) and **about 20 of 32** minors (up from 10 of 31). Every number keeps its evidence label. Nothing becomes "Confirmed" without a dated, complete record.

## Decisions for you

1. **Priority:** keep the hand-checked records where they exist and use imports only for gaps *(recommended)*, or replace them with imports wherever the two agree?
2. **Minor edition:** use the minor version from the student's admission-term catalog *(recommended, shown as an assumption)*, or always use the newest version?
3. **Unclear rules:** show them as course lists that don't count toward credits *(recommended, safest)*, or count them using a best guess with a warning?
4. **Snapshot:** commit the imported files to the repository *(recommended, reviewable)*, or fetch them fresh at every build?
5. **Order of hand fixes:** which programs should be checked first?
