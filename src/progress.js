const courseKey = (code) => code.replace(/\s/g, '').toUpperCase();
const isRequirement = ({ rule }) => rule === 'all' || rule === 'choose';
const sumCredits = (courses) => courses.reduce((sum, { credits }) => sum + credits, 0);

export function planProgress(major, minor, checked) {
  const sections = [
    { id: 'degree', record: major },
    { id: 'minor', record: minor },
  ];
  const aliases = new Map();

  for (const { record } of sections) {
    for (const { courses } of record?.groups ?? []) {
      for (const course of courses) {
        for (const alias of course.aliases ?? []) {
          aliases.set(courseKey(alias), courseKey(course.code));
        }
      }
    }
  }

  const identify = (code) => aliases.get(courseKey(code)) ?? courseKey(code);
  const completedKeys = new Set(checked.map(identify));
  const allCourses = new Map();
  const placements = new Map();

  const grouped = sections.map(({ id, record }) => ({
    id,
    groups: (record?.groups ?? []).map((group) => {
      const courses = new Map();
      const reference = (group.scope ?? record.scope) === 'reference';
      const groupKey = `${id}:${group.id}`;

      for (const course of group.courses) {
        const key = identify(course.code);
        const marked = completedKeys.has(key);
        const current = { ...course, key, marked };
        if (!courses.has(key)) courses.set(key, current);

        const known = allCourses.get(key);
        const priority = !reference && isRequirement(group) ? 2 : reference ? 0 : 1;
        if (!known || priority > known.priority) allCourses.set(key, { ...current, priority });

        if (isRequirement(group)) {
          if (!placements.has(key)) placements.set(key, new Set());
          placements.get(key).add(groupKey);
        }
      }

      return { ...group, courses: [...courses.values()], reference };
    }),
  }));

  // One completed course is one set of earned credits. Where the published rules
  // don't resolve multiple placements, leave the requirement assignment open.
  const sharedKeys = new Set([...placements].filter(([, groups]) => groups.size > 1).map(([key]) => key));
  const completed = [...allCourses.values()].filter(({ marked }) => marked);

  return {
    completedCredits: sumCredits(completed),
    completedCount: completed.length,
    sharedCourses: completed.filter(({ key }) => sharedKeys.has(key)),
    sections: grouped.map(({ id, groups }) => ({
      id,
      groups: groups.map((group) => {
        const courses = group.courses.map((course) => ({ ...course, shared: sharedKeys.has(course.key) }));
        const marked = courses.filter((course) => course.marked);

        if (!isRequirement(group)) return { ...group, courses, earned: sumCredits(marked), remaining: null };

        const applicable = marked.filter((course) => !course.shared);
        const target = group.credits ?? sumCredits(courses);
        const requiredPool = new Set((group.options?.requiredFrom ?? []).map(identify));
        const subsetEarned = sumCredits(applicable.filter(({ key }) => requiredPool.has(key)));
        const subsetShortfall = Math.max(0, (group.options?.requiredFromCredits ?? 0) - subsetEarned);
        const earned = Math.min(sumCredits(applicable), target - subsetShortfall);

        return { ...group, courses, credits: target, earned, remaining: target - earned };
      }),
    })),
  };
}

export function requirementTotals(groups) {
  return groups.reduce((totals, group) => {
    if (group.remaining === null) return totals;
    return { earned: totals.earned + group.earned, target: totals.target + group.credits };
  }, { earned: 0, target: 0 });
}
