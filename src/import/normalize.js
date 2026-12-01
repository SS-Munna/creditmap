// Converts one IUB program response into the tidy snapshot format stored in src/data/iub.
import { parseEditionLabel, closeRanges } from './editions.js';
import { formatCode } from './rules.js';
import { pageUrl } from './programs.js';

const text = (node) => (node == null ? '' : typeof node === 'string' ? node
  : Array.isArray(node) ? node.map(text).join(' ') : node.text ?? text(node.children ?? []));
const tidy = (value) => text(value).replace(/\s+/g, ' ').trim();

// "ENV 414 (ENV 415)" -> ENV 414 with alias ENV 415; "ECN 490 (a)" -> ECN 490A.
export function parseCourseCode(raw) {
  const value = String(raw ?? '').trim();
  const letter = value.match(/^(.*?)\s*\(([a-z])\)$/i);
  if (letter) return { code: formatCode(letter[1] + letter[2]), aliases: [] };
  const alias = value.match(/^(.*?)\s*\((.+)\)$/);
  if (alias) return { code: formatCode(alias[1]), aliases: [formatCode(alias[2])] };
  return { code: formatCode(value), aliases: [] };
}

export function normalizeProgram(json, slug, checked) {
  const program = json.program ?? {};
  const editions = (program.programPlan ?? []).map((plan) => {
    const label = tidy(plan.syllabusCatalogue);
    const structure = (plan.programStructure?.table ?? []).map((row) => [tidy(row.course), tidy(row.credits)]);
    const total = structure.find(([name]) => /total/i.test(name))?.[1] || null;
    return {
      label,
      ...parseEditionLabel(label),
      total,
      structure,
      sections: (plan.courseList ?? []).map((section) => ({
        title: tidy(section.title),
        tables: (section.table ?? []).map((table) => ({
          heading: tidy(table.subTitle),
          courses: (table.courses ?? []).filter((course) => course?.code).map((course) => {
            const { code, aliases } = parseCourseCode(course.code);
            const credits = Number(course.creditHour);
            const row = [code, tidy(course.name), Number.isFinite(credits) ? credits : null];
            return aliases.length ? [...row, aliases] : row;
          }),
        })).filter(({ courses }) => courses.length > 0),
      })).filter(({ tables }) => tables.length > 0),
    };
  });
  return { slug, name: tidy(program.programName), page: pageUrl(slug), checked, editions: closeRanges(editions) };
}
