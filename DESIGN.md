---
name: CreditMap
description: A compact course and credit planner for IUB students
colors:
  primary: "#285642"
  primary-hover: "#1e4735"
  primary-tint: "#e8f0e9"
  ink: "#202421"
  muted: "#555e56"
  paper: "#ffffff"
  ground: "#f7f7f4"
  surface: "#f1f3ee"
  line: "#dedfd8"
  line-strong: "#828a81"
typography:
  display:
    fontFamily: "Geist, 'Segoe UI', sans-serif"
    fontSize: "2.45rem"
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

A compact title leads to plan inputs and results. The desktop workspace places the form beside the checklist. At 800px and below, the form sits above the results and collapses after submission. The course code, title, and credits remain visible within each tappable row.

## Colors and typography

Warm neutral surfaces, dark text, and fine borders carry the hierarchy. A single forest green marks primary actions, links, checkboxes, focus, and the active checklist view. Geist sets headings, fields, and course records. Credit figures use tabular numerals.

## Interaction

Use native selects, collapsible requirement groups, and full-row checkbox targets. Group labels say whether the course is required, elective, or a published reference. Checked credits, verified degree credits, and reference credits have separate labels. Missing intake records sit alongside linked IUB sources.
