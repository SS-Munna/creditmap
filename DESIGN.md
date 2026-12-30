---
name: CreditMap
description: A compact course and credit planner for IUB students
colors:
  primary: "#285642"
  primary-hover: "#1e4735"
  primary-tint: "#e8f0e9"
  ink: "#202421"
  muted: "#4b534c"
  faint: "#6a726b"
  paper: "#ffffff"
  ground: "#f7f7f4"
  surface: "#f5f7f2"
  surface-2: "#eceee8"
  line: "#dedfd8"
  line-strong: "#828a81"
  warn: "#8a5a12"
  warn-soft: "#fbf3e4"
typography:
  display:
    fontFamily: "Geist, 'Segoe UI', sans-serif"
    fontSize: "2.1rem"
    fontWeight: 680
    lineHeight: 1.13
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Geist, 'Segoe UI', sans-serif"
    fontSize: "1.32rem"
    fontWeight: 650
    lineHeight: 1.25
  field-label:
    fontFamily: "Geist, 'Segoe UI', sans-serif"
    fontSize: "0.85rem"
    fontWeight: 630
rounded:
  panel: "16px"
  control: "10px"
spacing:
  workspace-gap: "19px"
  form-gap: "14px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    height: "44px"
  select:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
---

# CreditMap design system

Rebuilt from scratch on 17 December 2026: one stylesheet (`src/styles.css`) with one set of tokens, written in page order. Contemporary and calm: warm neutral ground, white cards with a 16px radius and a soft shadow, pill tabs, and one forest green for every action.

## Layout

- **Header**: the logo (pixel doodle tile + “CreditMap”), a pill navigation track (Courses, CGPA with the current CGPA as a badge), the IUB link, and Clear data when something is saved.
- **Welcome** (no plan yet): an eyebrow, a large headline and one paragraph, then the plan form card beside a “How it works” card with three numbered steps.
- **Courses page** (plan chosen): the form disappears; the results card leads with the program name, “· Change” (opens the form as one row), Save PDF and a primary “CGPA →” button. Below, a progress strip (sticky on desktop) and tabs: What’s left, Degree, Minor, Sources.
- **CGPA page**: a hero card (ring, big CGPA “/ 4.00”, standing pill, credits, iRAS check), then tabs: Your grades first, Reach a target second, with Save PDF on the right.

## Colors and typography

Forest green (#285642) marks actions, links, checkboxes, focus, progress and finished work. Muted amber is only for caveats and warnings: older catalogs, unlisted credits, grades still missing, failed courses. Geist sets all text; figures use tabular numerals. Body text is 15–16px and notes are never below 12px.

## Components

- **Logo**: the maker’s dotted pixel doodle (from their portfolio) in a dark 40px tile, with a small green tick badge on the corner. It waves on load, every 16 seconds and on hover, and gives a thumbs-up with a small hop when a course is ticked or added, a route is used or a semester is finished. Still when the system asks for reduced motion. Phones under 380px show the tile alone.
- **Progress strip**: per section, “about N credits left” with a large number, a bar, and one caption (“106 of 134 credits done, with your minor · Why ‘about’?”). A second line splits what’s left into parts that add up to the number: “Left: 22 major and foundation + 3 minor + 3 not listed by IUB”. With no minor chosen, the minor part says “(not chosen)” and What’s left offers “Choose your minor”, which opens the form on that field. The minor’s own bar says whether it is part of the degree total or on top of it.
- **Checklist**: a one-line hint (“Tick each course you’ve passed”), “Open all groups”, search with an icon, and All / Left / Done pills. Groups are disclosure rows with rule chips and a mini bar; course rows are rounded with custom checkboxes and turn green when ticked.
- **What’s left**: required courses first with a green “N courses · X cr” badge, then choices with a grey “Pick X more cr” badge and options on demand. “Older catalog” and “Check with advisor” are chips, not sentences. The section head says “X cr listed below + about Y cr not listed”.
- **Grade pills**: every grade is a row of tappable pills (A … F) plus an “Other” menu for W, I, P, S, U and Y. Tapping the chosen pill clears it. F turns amber.
- **CGPA ring**: the CGPA as an arc out of 4.00; on Reach a target, a lighter arc shows the CGPA after next semester and a tick marks the target. Numbers ease to new values.
- **Impact hints**: “Retake to A: +0.15” on every grade below A and “An A adds +0.06” on courses with no grade yet; “+0.04 on your CGPA” under each planned course; “A adds +0.15” on each course a student could retake, counting the new courses planned beside it. All of them are worked out again after every change: the number eases to its new value and glows amber for a second.
- **Live CGPA bar**: a green bar that stays at the bottom of the screen while grades are picked, with the CGPA and what the last change did (“MAT 104: B +0.06”).
- **Target bar**: “I want a CGPA of [3.40]”, a 2.00–4.00 slider, quick picks (3.00, 3.25, 3.50, 3.75).
- **Path choice**: three buttons under the target, each a title and one plain line: Choose my path (the default), Suggest a path, By graduation.
- **Choose my path**: a tick list of courses a retake could raise, biggest gain first (eight, then “Show all”), and new courses for next semester. Beside it, the answer updates with every tick: a verdict pill (“Enough ✓ No more courses needed”, “Not enough yet”, “You’re there ✓”), one headline, then either the grade to get in each course, or a bar from today’s CGPA to the target with “Retake at least 2 more” and one-tap buttons for the courses that help most. “Save as my plan” fills the saved plan below and the PDF. On narrow screens a green bar at the bottom of the list keeps the verdict in view and jumps to the grades.
- **Route cards** (Suggest a path): Fewest courses, Balanced, Easiest grades (outlined). Each lists courses with the grade needed as a green pill, retakes tagged in amber, CGPA after, and “Use this route”. A heavy-load note appears above 18 credits.
- **Set limits** (Suggest a path): a modal with checkboxes for courses the student is willing to retake, each with what an A would add, and an optional credit limit.
- **Clear data** and **Save PDF** as described in PRODUCT.md; the PDF uses print-only report styles.

## Report (PDF)

`src/Report.jsx`, laid out by the `@media print` block in `src/styles.css`. A4, white, the same green and Geist, sized in points. It should read like a clean academic statement, not a screenshot of the app.

- **Header**: the doodle tile giving a thumbs-up, “CreditMap”, and on the right “Academic progress report” with the date. A green rule underneath.
- **Student block**: the program name large (“Grades and CGPA” when no program is chosen), the intake and minor, and the checklist edition in small grey.
- **Summary card**: three panels. The CGPA ring with “3.22 / 4.00” and the standing pill; credits earned with “N counted in the CGPA” and the iRAS figure on its own line; progress bars for degree and minor with “about N cr left”.
- **Courses and grades**: a table with zebra rows and grade badges by band: A dark green, B light green, C grey, D light amber, F dark amber, W and other codes outlined, no grade a dash. The header repeats on every page and rows never split. The CGPA working (“CGPA = quality points ÷ credits”) appears once, at the end of the table. The Title column is left out when no course has a title.
- **Next semester plan**: the planned courses with expected grades and amber “retake, replaces F” tags, beside a box with semester GPA, CGPA after, and the target with a Met / Not met yet pill. Kept on one page.
- **What’s left**: degree, then minor, as two columns of cards. Required groups first with a green badge, choices with “Pick X cr”; course codes are small tags, choice lists stop at 14 with “+N more”. Subset rules are one amber line, and borrowed groups say “Extra courses from X also count”.
- **Closing box**: the IUB grading scale, how retakes and special grades count, and “Unofficial”, kept together.
- **Footer** (page margin boxes): “CreditMap · unofficial progress report” and “Page X of Y”.
- Backgrounds print (`print-color-adjust: exact`). The browser’s suggested file name is “CreditMap report YYYY-MM-DD”.

## Writing

One idea per line, no repeated caveats. Rules are chips, not sentences. Plain words over symbols: “about 106 credits left”, not “≈106 cr”.
