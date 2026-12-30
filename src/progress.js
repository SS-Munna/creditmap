// Progress engine. Pure functions only, so they can be tested in Node.
//
// Evidence: a group counts as "dated" only when it (or its record) explicitly says
// scope: 'dated', meaning IUB dates that catalog to the student's intake. Anything
// else, including a missing scope, is treated as an undated reference.
//
// Allocation: every checked course earns its credits once. Within a section (degree,
// then minor) each course is assigned to one requirement group, preferring a group
// that names it as required, then a group whose compulsory subset still needs it,
// then the most specific group that still has room. A group may also take the
// overflow of another group (options.alsoCountsFrom: that group's id), for example
// "Internship (3 cr) plus one more major elective": those courses go there only once
// their own group is full, and are not listed in it. alsoCountsFrom may also be a list
// of course-list groups ("Technical electives" fed by several area lists). A course the degree already uses
// is never taken away from the degree by a minor; the minor shows it as awaiting
// approval instead.
//
// Totals: IUB's degree total usually includes a minor (record.minorCredits, from its
// program-structure table). The degree section then counts the minor's credits too, so
// what's left = listed courses + the minor + credits IUB counts but doesn't list.

export const courseKey = (code) => String(code).replace(/\s/g, '').toUpperCase();
const isRequirement = ({ rule }) => rule === 'all' || rule === 'choose';
const sumCredits = (courses) => courses.reduce((sum, { credits }) => sum + credits, 0);

export function makeIdentify(records) {
  const aliases = new Map();
  for (const record of records) {
    for (const { courses } of record?.groups ?? []) {
      for (const course of courses) {
        for (const alias of course.aliases ?? []) aliases.set(courseKey(alias), courseKey(course.code));
      }
    }
  }
  return (code) => {
    const key = courseKey(code);
    return aliases.get(key) ?? key;
  };
}

// Toggle one course in a stored list. Legacy entries (spaced codes, aliases) are
// normalized first, so a checked alias can always be unchecked.
export function toggleCheck(entries, key, identify) {
  const normalized = [...new Set(entries.map(identify))];
  return normalized.includes(key) ? normalized.filter((entry) => entry !== key) : [...normalized, key];
}

export function parseTotal(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return { min: value, max: value };
  if (typeof value === 'string') {
    const numbers = value.match(/\d+/g)?.map(Number);
    if (numbers?.length) return { min: Math.min(...numbers), max: Math.max(...numbers) };
  }
  return null;
}

function groupState(group) {
  const assignedCredits = sumCredits(group.assigned);
  const subsetEarned = sumCredits(group.assigned.filter(({ key }) => group.pool.has(key)));
  const subsetShortfall = Math.max(0, group.subsetCredits - subsetEarned);
  const earned = Math.min(assignedCredits, Math.max(0, group.target - subsetShortfall));
  return { assignedCredits, subsetEarned, subsetShortfall, earned };
}

function preference(group, key) {
  const { assignedCredits, subsetShortfall } = groupState(group);
  const needsForSubset = group.pool.has(key) && subsetShortfall > 0;
  const hasRoom = assignedCredits < group.target;
  const overflowOnly = !group.courses.some((course) => course.key === key);
  return [
    group.rule === 'all' ? 0 : 1,
    needsForSubset ? 0 : 1,
    hasRoom ? 0 : 1,
    overflowOnly ? 1 : 0,
    group.reference ? 1 : 0,
    group.courses.length,
    group.index,
  ];
}

function compare(a, b) {
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
}

// The groups whose courses a group may also count (options.alsoCountsFrom).
function sourcesOf(group, groups) {
  const ids = [group.options?.alsoCountsFrom ?? []].flat();
  return ids.map((sourceId) => groups.find(({ id }) => id === sourceId)).filter(Boolean);
}

function buildSection(id, record, identify, completedKeys, claimed) {
  const groups = (record?.groups ?? []).map((group, index) => {
    const seen = new Set();
    const courses = [];
    for (const course of group.courses) {
      const key = identify(course.code);
      if (seen.has(key)) continue;
      seen.add(key);
      courses.push({ ...course, key, marked: completedKeys.has(key) });
    }
    const requirement = isRequirement(group);
    return {
      ...group,
      index,
      courses,
      requirement,
      reference: (group.scope ?? record.scope) !== 'dated',
      target: requirement ? group.credits ?? sumCredits(courses) : 0,
      pool: new Set((group.options?.requiredFrom ?? []).map(identify)),
      subsetCredits: group.options?.requiredFromCredits ?? 0,
      assigned: [],
    };
  });

  const eligible = new Map();
  const rowsByKey = new Map();
  for (const group of groups) {
    if (!group.requirement) continue;
    const sources = sourcesOf(group, groups);
    const own = new Set(group.courses.map(({ key }) => key));
    const candidates = [...group.courses, ...sources.flatMap(({ courses }) => courses).filter(({ key }) => !own.has(key))];
    for (const course of candidates) {
      if (!course.marked) continue;
      if (!rowsByKey.has(course.key)) rowsByKey.set(course.key, course);
      if (!eligible.has(course.key)) eligible.set(course.key, []);
      eligible.get(course.key).push(group);
    }
  }

  const placement = new Map();
  const pending = new Map();
  const order = [...eligible.keys()].sort((a, b) => eligible.get(a).length - eligible.get(b).length);

  for (const key of order) {
    const options = eligible.get(key);
    const course = rowsByKey.get(key);
    const prior = claimed.get(key);
    if (prior) {
      pending.set(key, { ...course, claimedBy: prior });
      continue;
    }
    const best = [...options].sort((a, b) => compare(preference(a, key), preference(b, key)))[0];
    const overflow = groupState(best).assignedCredits >= best.target;
    best.assigned.push(course);
    placement.set(key, { groupId: best.id, title: best.title, overflow, alternatives: options.length - 1 });
    if (!overflow) claimed.set(key, { section: id, groupId: best.id, title: best.title });
  }

  const finished = groups.map((group) => {
    const rows = group.courses.map((course) => {
      if (!course.marked) return course;
      if (pending.has(course.key)) return { ...course, status: 'pending', claimedBy: pending.get(course.key).claimedBy };
      const place = placement.get(course.key);
      if (!place) return { ...course, status: 'listed' };
      if (place.groupId !== group.id) return { ...course, status: 'elsewhere', countedIn: place.title };
      return { ...course, status: place.overflow ? 'overflow' : 'counted', alternatives: place.alternatives };
    });
    const marked = rows.filter(({ marked }) => marked);

    if (!group.requirement) {
      return { ...group, courses: rows, credits: group.credits ?? null, earned: sumCredits(marked), remaining: null, complete: false };
    }
    const { earned, subsetShortfall } = groupState(group);
    return {
      ...group,
      courses: rows,
      credits: group.target,
      earned,
      remaining: group.target - earned,
      subsetShortfall,
      complete: earned >= group.target,
    };
  });

  const requirementGroups = finished.filter(({ requirement }) => requirement);
  const tally = (list) => list.reduce((total, { earned, credits }) => ({
    earned: total.earned + earned,
    target: total.target + credits,
  }), { earned: 0, target: 0 });
  const dated = tally(requirementGroups.filter(({ reference }) => !reference));
  const reference = tally(requirementGroups.filter(({ reference: isReference }) => isReference));
  const tracked = { earned: dated.earned + reference.earned, target: dated.target + reference.target };
  const published = parseTotal(record?.totalCredits ?? record?.publishedTotal);
  const unmapped = published ? Math.max(0, published.min - tracked.target) : 0;
  const pendingCourses = [...pending.values()];

  let status = 'none';
  if (requirementGroups.length > 0) {
    const fullyDated = reference.target === 0;
    const settled = !record.missing?.length && published && published.min === published.max && tracked.target === published.min;
    if (fullyDated && settled) status = 'verified';
    else if (dated.target > 0) status = 'partial';
    else status = 'reference';
  } else if (finished.length > 0) {
    status = 'listed';
  }

  const remaining = published
    ? { min: Math.max(0, published.min - tracked.earned), max: Math.max(0, published.max - tracked.earned) }
    : { min: tracked.target - tracked.earned, max: tracked.target - tracked.earned };

  return {
    id,
    groups: finished,
    status,
    done: tracked.earned,
    required: published ?? { min: tracked.target, max: tracked.target },
    minorShare: null,
    estimate: status !== 'verified',
    totals: { dated, reference, tracked },
    published,
    unmapped,
    remaining,
    hasTarget: Boolean(published) || tracked.target > 0,
    pending: pendingCourses,
    pendingCredits: sumCredits(pendingCourses),
  };
}

// Counts the minor inside the degree. Its courses are placed in the minor section, where a
// course the degree already uses earns nothing, so no credit is counted twice.
function includeMinor(degree, minor, { minorCredits: credits = 0, minorOrSpecialization = false } = {}, chosen) {
  if (!credits || !degree.hasTarget) return degree;
  const earned = Math.min(credits, minor.totals.tracked.earned);
  const { target } = degree.totals.tracked;
  const required = degree.published ?? { min: target + credits, max: target + credits };
  const done = degree.done + earned;
  const status = degree.status === 'verified' ? 'partial' : degree.status;
  return {
    ...degree,
    status,
    estimate: true,
    done,
    required,
    unmapped: degree.published ? Math.max(0, degree.published.min - target - credits) : 0,
    remaining: { min: Math.max(0, required.min - done), max: Math.max(0, required.max - done) },
    minorShare: { credits, earned, left: credits - earned, chosen },
    minorOrSpecialization,
  };
}

// The unfinished requirements of one section, as a to-do list:
//   required: specific courses still needed
//   choose:   credits still needed from a list (with any compulsory subset)
// Groups without a countable rule are listed separately as `unclear`.
export function leftToDo(section) {
  const items = [];
  const unclear = [];
  for (const group of section.groups) {
    const open = group.courses.filter((course) => !course.marked || course.status === 'pending');
    if (!group.requirement) {
      if (group.confidence === 'unclear' && open.length) unclear.push({ id: group.id, title: group.title, courses: open });
      continue;
    }
    if (group.complete) continue;
    const base = { id: group.id, title: group.title, creditsLeft: group.remaining, reference: group.reference, confidence: group.confidence };
    if (group.rule === 'all') {
      items.push({ ...base, kind: 'required', courses: open });
    } else {
      items.push({
        ...base,
        kind: 'choose',
        courses: open,
        subset: group.subsetShortfall > 0 ? { credits: group.subsetShortfall, from: group.options.requiredFrom } : null,
        alsoFrom: sourcesOf(group, section.groups).map(({ title }) => title),
      });
    }
  }
  const required = items.filter(({ kind }) => kind === 'required');
  return {
    items,
    unclear,
    creditsLeft: items.reduce((sum, { creditsLeft }) => sum + creditsLeft, 0),
    requiredCourses: required.reduce((sum, { courses }) => sum + courses.length, 0),
  };
}

export function planProgress(major, minor, checked) {
  const identify = makeIdentify([major, minor]);
  const completedKeys = new Set(checked.map(identify));
  const claimed = new Map();
  const degreeSection = buildSection('degree', major, identify, completedKeys, claimed);
  const minorSection = buildSection('minor', minor, identify, completedKeys, claimed);
  const sections = [includeMinor(degreeSection, minorSection, major ?? {}, Boolean(minor)), minorSection];

  const unique = new Map();
  for (const section of sections) {
    for (const group of section.groups) {
      for (const course of group.courses) {
        if (course.marked && !unique.has(course.key)) unique.set(course.key, course);
      }
    }
  }
  const completed = [...unique.values()];

  return {
    identify,
    completedCredits: sumCredits(completed),
    completedCount: completed.length,
    sections,
  };
}
