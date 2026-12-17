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
  surface: "#f1f3ee"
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
  panel: "8px"
  control: "6px"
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

## Layout

A compact title leads to the plan form and results. On desktop the form sits beside the checklist, and the credit summary stays pinned while you scroll. Once a checklist is showing, the title shrinks (desktop) or hides (phone, 800px and below), and the form collapses into a one-line plan summary on phones. After the first lookup the results update as the form changes; the submit button becomes "Done" and only appears on phones.

## Colors and typography

Warm neutral surfaces, dark text and fine borders carry the hierarchy. One forest green marks actions, links, checkboxes, focus, progress and completed groups. A muted amber (`warn`) is kept for evidence caveats only: uncounted credits, reference rules and courses awaiting approval. Geist sets all text. Course titles are 15px and notes 13–14px, so nothing important falls below 12px. Credit figures use tabular numerals.

## Components

- **Summary cards** (Degree, Minor): a status pill (Confirmed / Partly confirmed / Reference / No checklist yet), one large "cr left" figure prefixed with ≈ when it is an estimate, a progress bar, and a single caption line. The explanation sits behind "How these numbers work", not on the card.
- **Requirement groups**: a disclosure row with the title, a rule chip (Required, Choose N cr, Course list), an amber Reference chip where it applies, a mini progress bar and `earned/target`. Finished groups show a green check and title. The first unfinished group opens by default.
- **Evidence chips on imported groups**: a dashed “Inferred” chip when the rule was read through a known IUB wording, and an amber “Rule not confirmed” chip when the group is a course list that counts no credits. The explanation sits inside the group.
- **Clusters**: consecutive groups titled "Area · Topic" are nested under one "Area" row (for example, CSE technical electives).
- **Course rows**: the whole row is the checkbox target. A short status line appears only when it matters (counted in another group, over the limit, awaiting minor approval).
- **Filters**: search plus an All / Left / Done segmented control. Left also hides finished groups.
- **What’s left tab** (first tab once anything is ticked): per section, required courses first as checkable rows with a green “N courses · X cr” badge, then choices with a grey “Pick X more cr” badge whose options open on demand. Unlisted credits and unconfirmed parts sit in grey notes at the end. Copy list gives a plain-text version.
- **Header navigation**: Planner and CGPA links; the CGPA link carries the current CGPA as a badge.
- **Clear data**: a quiet outlined button at the right of the header, shown only when something is saved; it turns into a bin icon on phones under 420px and shows “Cleared ✓” for a moment after clearing.
- **Report (PDF)**: “Save report (PDF)” on the CGPA hero and the planner summary opens the print dialog. Print styles hide the app and show an A4 report: green rule under the title, a stats strip, compact tables, and What’s left as a list.
- **CGPA page**: a hero card (big CGPA, standing pill, iRAS check) and two tabs. **Reach a target** opens with a green target bar (“I want a CGPA of [3.50] next semester | by graduation”). Below it, route cards (Fewest courses / Balanced / Easiest grades; the easiest is outlined) list each course with the grade needed as a green pill and retakes tagged in amber, with “Use this route”. A “Retakes: N of M allowed” button opens a modal window to untick courses the student won’t retake and set a credit limit. The Next semester panel lists planned courses with expected grades, semester GPA and CGPA after. **Your grades** holds the grade table and Add a course. On phones everything stacks and table rows show course on top, credits and grade below.

## Writing

One idea per line, no repeated caveats. Rules are chips, not sentences. Catalog notes stay inside their group or behind "About this checklist".
