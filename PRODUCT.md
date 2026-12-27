# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

The frontend uses React and Vite. GitHub Pages is the recommended static hosting target. [Vite deployment guide](https://vite.dev/guide/static-deploy#github-pages)

## Brand Commitments

The application is named CreditMap.

## Users

The project starts as a personal planning tool for its creator and is intended to be publicly available to other Independent University, Bangladesh (IUB) undergraduate students. Students use it to work out what they still need to complete for their degree.

## Product Purpose

Turn IUB’s published curriculum and the student’s own completed-course selections into a clear view of the courses, requirements, and credits they still need to complete.

## Operating Context

1. Select an IUB school, a major, and a minor when applicable.
2. Select the admission semester and year. Show the applicable curriculum version before opening the course checklist.
3. Mark completed courses against the selected curriculum.
4. Check a separate results section for remaining courses, outstanding requirements, and credits still needed. Results update as the student changes their selections.

## Capabilities and Constraints

- The full planning workflow must work in phone and desktop browsers.
- Student-entered selections, courses and grades are kept only in the open browser tab (sessionStorage): they survive a reload and are gone when the tab is closed. A “Clear data” button in the header removes them at once. Nothing is uploaded; there is no backend database. (Decided 17 Dec 2026, replacing on-device storage, because not every student wants their CGPA left on a shared or borrowed device. Data an older build saved on the device is moved into the tab once and deleted from the device.)
- To keep a copy, students save a report as a PDF (“Save report (PDF)”), which uses the browser’s print dialog: plan, CGPA, courses and grades, next-semester plan and what’s left.
- One course record is kept across plans, so a student who changes major keeps every course: matching courses count toward the new major and the rest are listed as other courses.
- Use official IUB sources for schools, programs, course codes and credits, and degree requirements. Keep older and newer curricula available by effective term so the required courses, elective groups, and credit totals reflect the version that applies to each student. Apply documented course substitutions where IUB confirms they apply. A program’s minor requirement stays outstanding until the student meets it.
- Use the B.Sc. in Computer Science (CSC), Autumn 2021 intake, as the first curriculum to verify. The complete degree requirements and any later changes for this intake still need confirmation from an official CSC course plan. Show when a curriculum is unverified or unavailable so the student can tell when a remaining-credit total cannot be calculated.
- The CGPA page uses IUB’s Uniform Grading System and the Green Book rule that only the latest grade of a retaken course counts. IUB doesn’t say whether W, I, P, S, U and Y count in the CGPA’s credits, so they are left out and the page says so.
- Targets: the student sets the CGPA they want, then chooses how to get there:
  - **Choose my path**: they tick the courses they’ll retake and add any new ones. CreditMap says the grade to get in each, or that the picks aren’t enough, how many more retakes (or new credits) it takes, and which courses help most.
  - **Suggest a path**: CreditMap finds routes for next semester: the fewest courses, the easiest grades, and a balanced one in between. The student can rule out courses and set a credit limit.
  - **By graduation**: the average needed over the credits left.
  - All of it is arithmetic, not a prediction or IUB advice.
- The CGPA page is interactive: grades are picked from tappable pills, a target slider and ring update routes and the projected CGPA live, and hints show what a retake or a planned grade does to the CGPA.
- The logo uses the maker’s pixel doodle from their portfolio; it waves and gives a thumbs-up as students tick courses.
- Open decisions include which other programs and curriculum versions to support first and how to refresh the published curriculum data.

## Evidence on Hand

- IUB lists its academic schools in [IUB at a Glance](https://iub.ac.bd/about/iub-at-a-glance).
- IUB lists Computer Science (CSC) and Computer Science & Engineering (CSE) as separate programs. The Autumn 2021 Green Book documents foundation requirements and semester course offerings. [IUB International Student Guide 2024–25](https://iub.ac.bd/document/IUB%20International%20Student%20Guide%202024-25.pdf#page=8) · [IUB Green Book, Autumn 2021](https://ar.iub.edu.bd/handle/11348/539)
- IUB’s Economics and Marketing program pages show requirements by curriculum version, including elective and minor rules. [BSc in Economics](https://iub.ac.bd/academics/departments/economics/programs/undergraduate-programs/bachelor-of-science-bsc-in-economics) · [BBA in Marketing](https://iub.ac.bd/academics/undergraduate-programs/bba-in-marketing)
- IUB’s Green Book documents undergraduate academic policies, including major and minor declarations, credit transfers, and repeated courses. The Controller of Examinations publishes the letter-grade scale and special grade codes. [IUB Green Book, Autumn 2026](https://ar.iub.edu.bd/xmlui/handle/11348/1600) · [IUB Uniform Grading System, Spring 2026](https://iub.ac.bd/document/notification-regarding-grade-reporting-deadline_spring-2026-410bc318-5cda-4044-9a96-ca12f794102a.pdf#page=2)

## Product Principles

- Base progress on the student’s applicable IUB curriculum and the courses they mark as complete.
- Make the credit total and remaining requirements easy to find while the student checks off courses.
- Keep the course-planning workflow complete on both phones and PCs, with student input kept only in the open browser tab.
