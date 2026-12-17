// Turns one published IUB course table into a CreditMap requirement group.
//
// Every group carries a confidence:
//   clear   - the heading states the rule directly ("Must take 9 credits", "Any 2 courses")
//   pattern - read through a known IUB wording (a compulsory subset, a credit range)
//   unclear - no countable rule; shown as a course list that earns no requirement credit
const words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
const codePattern = /\b([A-Z]{3})\s?(\d{3}[A-Z]?)\b/g;

export const formatCode = (code) => String(code).trim().toUpperCase().replace(/^([A-Z]{2,4})\s*(\d)/, '$1 $2');
const compact = (code) => String(code).replace(/\s/g, '').toUpperCase();

export function statedCredits(text) {
  const match = text.match(/(\d+)\s*(?:[-–]\s*(\d+)\s*)?(?:credit|cr\b)|credits?\s*[:=]?\s*(\d+)(?:\s*[-–]\s*(\d+))?/i);
  if (match) {
    const min = Number(match[1] ?? match[3]);
    return { min, max: Number(match[2] ?? match[4] ?? min) };
  }
  // IUB sometimes writes the credits as a bare number: "Communication Skills (9)".
  const bare = text.match(/\(\s*(\d{1,2})\s*\)\s*$/);
  return bare ? { min: Number(bare[1]), max: Number(bare[1]), bare: true } : null;
}

export function courseCount(text) {
  const match = text.match(/\bany\s+(\d+|one|two|three|four|five|six|seven|eight)\b(?!\s+of\b)/i)
    ?? text.match(/choose\s+any\s+\d*\s*\((\w+)\)\s*course/i);
  if (!match) return null;
  return Number(match[1]) || words[match[1].toLowerCase()] || null;
}

export function cleanTitle(text) {
  return String(text)
    .replace(/\*\*.*$/s, '')
    .replace(/\*[^*]*\*/g, '')
    .replace(/\*[^*]*$/, '')
    .replace(/\[[^\]]*\]?/g, '')
    .replace(/\((?:[^()]*\b(?:credits?|credts?|must|any|students?)\b[^()]*)\)/gi, '')
    .replace(/\btotal\b.*$/i, '')
    .replace(/[|].*$/, '')
    .replace(/\s*[-–:]\s*\d+\s*credits?.*$/i, '')
    .replace(/\(\s*\d{1,2}\s*\)\s*$/, '')
    .replace(/:\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^group\s*:\s*/i, 'Group ')
    .replace(/[\s:–-]+$/, '');
}

// Rows: [{ code, name, credits }] with credits null when IUB lists none.
export function readRule(heading, rows, sectionHeading = '') {
  const counted = rows.filter(({ credits }) => Number.isFinite(credits));
  const sum = counted.reduce((total, { credits }) => total + credits, 0);
  const codes = new Map(rows.map((row) => [compact(row.code), row]));
  const pool = [...new Set([...heading.matchAll(codePattern)].map((match) => compact(match[1] + match[2])))]
    .filter((code) => codes.has(code)).map((code) => codes.get(code));
  const mandatory = /mandatory|compulsory|must\s+(?:take|have)/i.test(heading);
  const anyOneOf = /(?:any|at\s+least)\s+one\s+of|one\s+of\s+the\s+(?:following|four|three|two)/i.test(heading);
  const missingCredits = counted.length < rows.length;
  const unclear = (reason) => ({ rule: 'observed', confidence: 'unclear', reason });

  if (!counted.length) return unclear('IUB lists no credit values for these courses.');

  // "Group: A" tables can take their credits from the section heading ("Group A = 12 Credit Hours").
  const letter = heading.match(/^\s*group\s*:?\s*([A-Z])\b/i)?.[1];
  const groupCredits = letter && sectionHeading.match(new RegExp(`group\\s*${letter}\\s*=\\s*(\\d+)`, 'i'));
  const stated = statedCredits(heading) ?? (groupCredits ? { min: Number(groupCredits[1]), max: Number(groupCredits[1]) } : null);
  const count = anyOneOf ? null : courseCount(heading);
  const withPool = (credits, confidence, extra = {}) => {
    if (!pool.length || !mandatory) return { rule: credits === sum ? 'all' : 'choose', credits, confidence, ...extra };
    const subset = anyOneOf ? Math.min(...pool.map(({ credits: each }) => each ?? 0)) : pool.reduce((total, { credits: each }) => total + (each ?? 0), 0);
    if (subset > credits) return unclear(`The heading names ${pool.length} required courses worth more than the ${credits} credits it asks for.`);
    return {
      rule: 'choose',
      credits,
      confidence: 'pattern',
      options: { requiredFrom: pool.map(({ code }) => formatCode(code)), requiredFromCredits: subset },
      ...extra,
    };
  };

  if (rows.length === 1 && counted.length === 1 && (!stated || stated.min === sum)) return { rule: 'all', credits: sum, confidence: 'clear' };

  if (count) {
    const each = counted[0].credits;
    if (!counted.every(({ credits }) => credits === each)) {
      // "3 Credits (Any 1 from the followings)" with a 6-credit and a 3-credit option:
      // any one course meets the stated credits.
      if (count === 1 && stated && stated.min === stated.max && counted.every(({ credits }) => credits >= stated.min)) {
        return { rule: 'choose', credits: stated.min, confidence: 'pattern' };
      }
      return unclear('The heading counts courses, but the courses carry different credits.');
    }
    const target = count * each;
    if (stated && (target < stated.min || target > stated.max)) return unclear('The heading’s course count and credit total disagree.');
    if (target > sum) return unclear('The heading asks for more credits than the table lists.');
    return withPool(target, missingCredits ? 'pattern' : 'clear');
  }

  if (stated) {
    if (stated.min > sum) return unclear(`The heading states ${stated.min} credits but the table lists ${sum}.`);
    if (stated.min !== stated.max) {
      return withPool(stated.min, 'pattern', { rangeNote: `IUB lists ${stated.min}–${stated.max} credits; CreditMap counts ${stated.min}.` });
    }
    const confidence = missingCredits || stated.bare ? 'pattern' : 'clear';
    if (stated.min === sum) return { rule: 'all', credits: sum, confidence };
    if (/\bcore\b/i.test(heading) && !/optional|elective/i.test(heading)) {
      if (sum - stated.min <= 1) {
        return { rule: 'choose', credits: stated.min, confidence: 'pattern', rangeNote: `IUB’s heading says ${stated.min} credits but its course rows total ${sum}; CreditMap counts ${stated.min}.` };
      }
      return unclear(`The core heading states ${stated.min} credits but the courses total ${sum}.`);
    }
    if (mandatory && !pool.length && !/must\s+take\s+\d/i.test(heading)) return unclear(`Marked compulsory, but the heading states ${stated.min} credits and the table lists ${sum}.`);
    return withPool(stated.min, confidence);
  }

  if (/compulsory|mandatory|all\s+(?:the\s+)?(?:following|courses|six)/i.test(heading)) return { rule: 'all', credits: sum, confidence: 'pattern' };
  return unclear('The heading doesn’t state how many credits to take.');
}
