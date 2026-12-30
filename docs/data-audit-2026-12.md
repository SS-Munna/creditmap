# Course data audit, 17 December 2026

Every program, catalog edition and minor was checked for groups that count nothing, odd titles and codes, duplicates, and credit conflicts, then compared with IUB's published program pages (`npm run verify:iub`, `npm run coverage`). Only IUB's public pages were used. Rules marked "Check with advisor" use a figure IUB states but don't fully settle.

## What changed

| Where | Problem | Fix | IUB evidence |
|---|---|---|---|
| CSC (both editions) | "Internship or senior project" was a course list | 6-credit requirement: CSC 498 (6 cr), or CSE 499 (3 cr) plus one more CSC major elective | Program structure "Internship Program or Senior Project: 6"; semester plan "Senior Project / Internship + Major V" |
| CSC Autumn 2021 | "Other CSC courses in the Autumn 2021 schedule" listed CSC 121/121L/471 as if required | Removed; it was never a requirement | — |
| CSC undated | "Computing course listings" counted nothing | Computer skills, 4 cr from CSC 121 + 121L or CSC 101 + 101L | Foundation 42 = the other foundation groups (38) + 4 |
| CSC | "Listed CSC core courses"; CSC 100 shown as "0 cr" | "CSC core courses"; CSC 100 shows "No credit" (IUB lists it as 0-credit core) | Core table |
| CSE till Autumn 2023 | Internship course list; Humanities course list | Same internship rule as CSC; Humanities 6 cr with one Bangladesh-related course | Structure "Internship/Senior Project = 6"; plan "Senior Project / Internship + Major V" |
| CSE since Spring 2024 | 11 technical-elective areas counted nothing | "Technical electives" (15 cr) counts courses from all areas; depth and breadth noted | Structure "Technical Electives = 15 (depth 9, breadth 6)" |
| EEE core, ETE core | Rows total 70 / 69.5 against IUB's 69 | Count 69 | Core heading / structure |
| BBA programs, Economics, Mathematics | Natural sciences counted nothing | Count 6 (IUB: 6–7, Mathematics 6–8) | Headings "Must Take 6-7 Credits", "6 - 8 credits" |
| CEN, Mathematics, Physics | Humanities counted nothing | 6 cr with one Bangladesh-related course | IUB lists 6 cr; CSE page states the Bangladesh-related rule |
| Accounting, General Management, MIS (2023 catalogs) | Business core: 15 courses (45 cr) against 42 | Count 42 | Structure "Core Courses 42" |
| Finance, Marketing, Economics | Communication, numeracy, humanities and thesis lists counted nothing | Use the stated credits; ENG 101 and 105 required with ENG 102 or 104 by intake; ECN 490A, or ECN 490B + ECN 450 | Headings |
| Supply Chain Management 2026, Biochemistry | Foundation lists without credits | IUB's usual foundation figures, applied only because they add up exactly to the catalog's published foundation total (40–41, 39) | Structure tables |
| Media and Communication minor | Rows "CMN 2**", "CMN 3**", "CMN 4**" could never be ticked | One pick-one group per level, listing that level's CMN courses from the same IUB catalog | "One 200-Level Course" |
| MIS minor (general) | MIS 441 compulsory, MIS 306 missing | Compulsory 401, 405, 430, 465; pick one of 305, 306, 455, 470, 480, 441 | Curriculum 3 minor tables |
| BCB, ESM, Microbiology | "MATH 101/102 · MAT I" | MAT 101 with MAT 102 accepted, noted | Numeracy table |
| Imported minors and titles | "List of Minor Courses (Minor in …) for ‘…’ · GROUP A 12 credits", "credts", all-caps titles, double spaces, "*remark" in titles | "Group A", tidy titles, remarks moved to notes | — |
| SCM | SCM 450 is "Total Quality Management" in Group A and "Enterprise Resource Planning" in Group B | Kept as published with a visible note: one code is likely a typo | Major and minor tables |
| Global Studies | "3 Credits (Any 1)" with a 6-credit and a 3-credit option counted nothing | Count 3 | Heading |

## Deliberately left as course lists

These conflict on IUB's own pages, and each list's note says how:

- EEE and ETE elective areas, CSE (till Autumn 2023) specializations: they share their 15 credits with the minor, so counting them would double-count.
- Mathematics core (heading 30, rows 50) and electives (no target); Microbiology core (structure 72, rows 78); Sociology core (heading 41, rows 47).
- CSE since Spring 2024: natural sciences (catalog PHY 101/102, flowchart PHY 111/112) and CSE 316L (3 cr pushes the core to 71 against 69).
- Accounting till Autumn 2022 internship (structure 6, table 3); Pharmacy numeracy (only a 0-credit tutorial listed); Linguistics minor (no selection rule).

## How it is built

- `src/progress.js`: `options.alsoCountsFrom` lets a requirement take another group's overflow (the internship's "+ one more elective") or several course lists (CSE's elective areas). Overflow courses go there only once their own group is full, and are never listed twice.
- `src/import/build.js`: wildcard expansion, `rowFixes`, foundation figures checked against the published foundation total, notes for code and structure conflicts, tidier titles.
- `src/import/rules.js`: a core at most one credit under its rows counts the heading; "Any 1" with mixed credits counts the stated credits.
- Tests: `tests/progress.test.js` (overflow) and `tests/import.test.js` (clean-ups), plus the dataset invariants in `tests/data.test.js`.

## Follow-up, 30 December 2026: the minor inside the degree total

Reported by a student: CSC showed 40 credits left, but the courses listed didn’t add up to that. The degree total already includes the 15-credit minor, and CreditMap was counting the minor separately and showing its credits as “not listed by IUB”.

- Checked against the program-structure table of every program and edition in the IUB snapshot, and against IUB’s live pages for CSC, CSE and Finance on the same day.
- The minor now counts toward the degree wherever IUB’s table has a minor row. The reported case went from 40 to 28 credits left: 22 listed + 3 minor + 3 not listed.
- The 3 CSC credits still not listed are IUB’s own gap: its structure asks for 59 core credits, and its core course list adds up to 56.
- Published totals from the same tables were added where the record had none (Accounting, English Language Teaching).
- `tests/progress.test.js` checks that the credits left equal the parts shown for every program with every minor.
