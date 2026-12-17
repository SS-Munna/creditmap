# CGPA and target-grade planner: proposal

Status: **built 9 December 2026**, with the student’s own design: ticked courses flow from the planner into a grade list. Decisions: show both the current CGPA and a next-semester projection with a target; start from ticked courses plus an Add-a-course form (no separate quick mode); latest retake grade counts for every term (it is in the Autumn 2021 Green Book too); a separate page in the header; data kept in the open tab only (since 17 Dec 2026; it was on the device before). The effort preferences (Keep / Flexible / Prioritize) were not built.

Update, 16 December 2026: replaced “Set grades to reach it” with **target routes**, as the student asked: type a target, get the easiest route and alternatives, and choose in a window which courses you won’t retake. How routes are found (`findRoutes` in `src/cgpa.js`): a retake adds (4 − old points) × credits at most and no new CGPA credits, so taking retakes in order of that gain reaches a target with the fewest courses; taking them lowest old grade first lowers the grade needed everywhere. Routes that another route beats on both retakes and top grade are dropped, and at most three are shown. Grades inside a route use the lowest top grade, then drop the biggest courses one step where the target still holds. Retakes must beat the old grade.

## What it does

A separate **CGPA** view next to the course planner, reached from the header. Everything stays in the browser session, like the planner.

1. **Where you are now.** Two ways to start:
   - *Quick:* type your current iRAS CGPA and the credits it is calculated on. Results are labelled as estimates, because a CGPA rounded to two decimals hides up to about ±0.005 × credits in quality points.
   - *Detailed:* enter course grades term by term. Course names and credits can be pulled from courses already ticked in the planner. This gives exact quality points and handles retakes properly.
2. **What-if.** Add next semester's courses with an expected grade each. See the semester GPA and the new CGPA immediately.
3. **Target.** Set a target CGPA and a horizon. The planner shows:
   - the average GPA needed over the remaining credits;
   - a suggested grade for each course that reaches the target with the fewest changes;
   - the highest CGPA you could reach if the target is out of reach;
   - sensitivity: what happens if any one grade slips one step.

## Effort preferences (proposed labels)

Each planned course gets one setting:

| Setting | Meaning in the calculation |
| --- | --- |
| **Keep my expected grade** | Locked. The solver never changes it. |
| **Flexible** | The solver may raise it, but only after Prioritize courses are used up. |
| **Prioritize** | The solver raises these first. |

The solver raises grades one step at a time, choosing the step that adds the most quality points (higher-credit courses first) within each tier. It stops when the target is met. These preferences only say where *you* are willing to work harder. They do not predict what grade you can actually get, and the screen will say so.

## Rules that need checking against IUB documents first

- **Grade scale and points.** Taken from the Controller of Examinations' Uniform Grading System (Spring 2026). Each letter and its points must be checked against the PDF before coding.
- **Special grades.** How F, W, I, pass/fail, transfer credits and exclusions are treated, and whether each one counts in the GPA denominator. A zero in the grade table does not prove a grade counts in the denominator.
- **Retakes.** IUB's Spring 2026 academic policy update says the latest retake grade counts. It still needs checking whether this applies to retakes taken before that term, and how the earlier attempt's credits are removed.
- **Graduation credits vs GPA credits.** These are kept as two separate numbers throughout.

## Open decisions for you

1. **Horizon:** end of next semester, by graduation, or both?
2. **Starting point:** quick mode, detailed mode, or both in the first version?
3. **Preference labels:** keep Keep / Flexible / Prioritize as described, or change them?
4. **Retakes:** apply "latest grade counts" to every term, or only from Spring 2026 until older rules are confirmed?
5. **Placement:** a separate page from the header, or a third tab inside the planner results?
