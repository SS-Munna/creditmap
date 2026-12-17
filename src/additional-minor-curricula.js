const marketingSource = {
  label: 'IUB Department of Marketing curriculum',
  url: 'https://iub.ac.bd/academics/undergraduate-programs/bba-in-marketing',
};

const misSource = {
  label: 'IUB Department of Management Information Systems curriculum',
  url: 'https://iub.ac.bd/academics/departments/mis/programs/undergraduate-programs/bba-in-management-information-system-mis',
};

const astronomySource = {
  label: 'IUB CASSA Astronomy & Astrophysics minor',
  url: 'https://cassa.bd/aac/minor/',
};

const accountingSource = {
  label: 'IUB Department of Accounting curriculum',
  url: 'https://iub.ac.bd/academics/departments/accounting/programs/undergraduate-programs/bachelor-of-business-administration-bba-in-accounting',
};

const economicsSource = {
  label: 'IUB Department of Economics curriculum',
  url: 'https://iub.ac.bd/academics/departments/economics/programs/undergraduate-programs/bachelor-of-science-bsc-in-economics',
};

const englishSource = {
  label: 'IUB Department of English and Modern Languages curriculum',
  url: 'https://iub.ac.bd/academics/undergraduate-programs/ba-in-english-language-teaching',
};

function courses(rows) {
  return rows.map(([code, title]) => ({ code, title, credits: 3 }));
}

function reference(source, missing, groups) {
  return { scope: 'reference', totalCredits: 15, groups, sources: [source], missing: [missing] };
}

const serviceMarketing = ['MKT 350', 'Service Marketing'];
const marketingRequired = [
  ['MKT 302', 'Advanced Marketing Management'],
  ['MKT 340', 'Advertising'],
  ['MKT 481', 'Consumer Behavior'],
];
const marketingElectives = [
  ['MKT 330', 'Sales Force Management'],
  ['MKT 360', 'Marketing Research'],
  ['MKT 380', 'Distribution Management'],
  ['MKT 401', 'International Marketing'],
  ['MKT 450', 'Product and Pricing Policies'],
  ['MKT 460', 'Apparel Marketing and Merchandising'],
  ['MKT 470', 'Brand Management'],
];

function marketingCurriculum(isBusiness) {
  const routes = isBusiness ? 'BBA students' : 'Economics and students outside the business school';

  return reference(
    marketingSource,
    `The dated Marketing minor checklist for ${routes}, or written confirmation from the Department of Marketing that the published course list applies to this intake.`,
    [
      {
        id: 'marketing-required', title: 'Compulsory courses', credits: 12, rule: 'all',
        note: `The published checklist uses this route for ${routes}.`,
        courses: courses([
          ...marketingRequired,
          isBusiness ? serviceMarketing : ['MKT 201', 'Principles of Marketing'],
        ]),
      },
      {
        id: 'marketing-elective', title: 'Marketing elective', credits: 3, rule: 'choose',
        courses: courses(isBusiness ? marketingElectives : [serviceMarketing, ...marketingElectives]),
      },
    ],
  );
}

const misElectives = {
  id: 'mis-elective', title: 'MIS elective', credits: 3, rule: 'choose',
  courses: courses([
    ['MIS 305', 'Object-Oriented Programming'],
    ['MIS 455', 'Web Applications and Internet'],
    ['MIS 465', 'E-commerce & Web Applications'],
    ['MIS 470', 'Decision Support Systems'],
    ['MIS 480', 'Knowledge Management Systems'],
  ]),
};

const misCsc = reference(
  misSource,
  'The dated MIS minor checklist for B.Sc. in Computer Science students. The department must confirm which four Group A courses are required, intake applicability, and any substitutions.',
  [
    {
      id: 'mis-csc-compulsory-list', title: 'Group A course list', rule: 'observed',
      note: 'The CSC route says Group A requires 12 credits and lists six 3-credit courses as compulsory. The department checklist must resolve which courses count.',
      courses: courses([
        ['ACN 201', 'Principles of Accounting'],
        ['MGT 201', 'Principles of Management'],
        ['SCM 340', 'Management Science'],
        ['MIS 341', 'Computers in Business'],
        ['MIS 441', 'Accounting Information Systems'],
        ['MIS 442', 'Management Information System'],
      ]),
    },
    misElectives,
  ],
);

const misGeneral = reference(
  misSource,
  'The dated MIS minor checklist for this major, or written confirmation from the department that the published course list applies to this intake.',
  [
    // IUB Curriculum 3 (Autumn 2025 onward): "Group: A - Compulsory [12 Credits]" and
    // "Group: B (Any one course from the following) [3 Credits]".
    {
      id: 'mis-required', title: 'Compulsory courses', credits: 12, rule: 'all',
      courses: courses([
        ['MIS 401', 'Database Management'],
        ['MIS 405', 'MIS and System Analysis'],
        ['MIS 430', 'Data Communication and Networking'],
        ['MIS 465', 'E-commerce & Web Applications'],
      ]),
    },
    {
      id: 'mis-elective', title: 'MIS elective', credits: 3, rule: 'choose',
      courses: courses([
        ['MIS 305', 'Object-Oriented Programming'],
        ['MIS 306', 'Introduction to Programming for Business'],
        ['MIS 455', 'Web Applications and Internet'],
        ['MIS 470', 'Decision Support Systems'],
        ['MIS 480', 'Knowledge Management Systems'],
        ['MIS 441', 'Accounting Information Systems'],
      ]),
    },
  ],
);

const astronomy = reference(
  astronomySource,
  'An Astronomy & Astrophysics minor approval or checklist from IUB that connects the published plan to this student’s intake and declaration.',
  [
    {
      id: 'astronomy-required', title: 'Compulsory courses', credits: 6, rule: 'all',
      note: 'CASSA lists PHY 101 and MAT 104 as prerequisites for AST 201, and AST 201 as prerequisite for AST 301.',
      courses: courses([
        ['AST 201', 'Introduction to Astronomy'],
        ['AST 301', 'Introduction to Astrophysics'],
      ]),
    },
    {
      id: 'astronomy-electives', title: 'Astronomy electives', credits: 9, rule: 'choose',
      courses: courses([
        ['PHY 230', 'Mathematics for Physics'],
        ['AST 401', 'Planets and Planetary Systems'],
        ['AST 402', 'Stars and Interstellar Medium'],
        ['AST 403', 'Galaxies and Intergalactic Medium'],
        ['AST 410', 'Radio Astronomy'],
        ['PHY 402', 'Cosmology'],
        ['PHY 424', 'Atmospheric and Space Physics'],
        ['PHY 430', 'Relativity: Special & General'],
        ['PHY 431', 'Particle and Nuclear Physics'],
        ['PHY 443', 'Black Hole Physics'],
      ]),
    },
  ],
);

const accountingIntermediate = [
  ['ACN 301', 'Intermediate Accounting'],
  ['ACN 305', 'Intermediate Accounting II'],
];
const accountingTaxAndAudit = [
  ['ACN 402', 'Income Tax Accounting'],
  ['ACN 403', 'Auditing'],
];
const accountingSharedElectives = [
  ['ACN 405', 'Cost Accounting I'],
  ['ACN 406', 'Cost Accounting II'],
  ['ACN 441', 'Accounting Information System'],
];

function accountingCurriculum(isBusiness) {
  const route = isBusiness ? 'BBA students' : 'non-BBA students';
  const compulsory = isBusiness ? accountingTaxAndAudit : [
    ['ACN 201', 'Principles of Accounting'],
    ['ACN 202', 'Management Accounting'],
  ];
  const electives = isBusiness ? [
    ['ACN 407', 'Business Taxation'],
    ['ACN 410', 'Advanced Accounting II'],
    ['ACN 415', 'Accounting Theory'],
    ['ACN 418', 'Sustainability & Environmental Accounting'],
    ['ACN 430', 'Accounting and Corporate Governance'],
  ] : accountingTaxAndAudit;

  return reference(accountingSource, `The dated Accounting minor checklist for ${route} for the selected intake.`, [
    {
      id: 'accounting-required', title: 'Compulsory courses', credits: 12, rule: 'all',
      note: `IUB publishes this route for ${route}.`,
      courses: courses([...accountingIntermediate, ...compulsory]),
    },
    {
      id: 'accounting-elective', title: 'Accounting elective', credits: 3, rule: 'choose',
      courses: courses([...accountingSharedElectives, ...electives]),
    },
  ]);
}

const economicsElectives = courses([
  ['ECN 303', 'Agricultural Economics'],
  ['ECN 308', 'International Trade Theory'],
  ['ECN 310', 'Money and Banking'],
  ['ECN 321', 'Econometrics I'],
  ['ECN 330', 'Development Economics'],
  ['ECN 335', 'Political Economy of Development'],
  ['ECN 340', 'Public Finance'],
  ['ECN 350', 'Environmental Economics'],
  ['ECN 351', 'Labor Economics'],
  ['ECN 361', 'History of Economic Thoughts'],
  ['ECN 380', 'Urban and Regional Economics'],
  ['ECN 382', 'Health Economics'],
  ['ECN 385', 'Industrial Organization'],
  ['ECN 404', 'Microeconomics II'],
  ['ECN 405', 'Macroeconomics II'],
  ['ECN 421', 'Econometrics II'],
  ['ECN 425', 'Mathematical Economics'],
  ['ECN 431', 'Welfare Economics'],
  ['ECN 435', 'Game Theory'],
  ['ECN 441', 'Natural Resource Economics'],
  ['ECN 442', 'Gender and Development'],
  ['ECN 445', 'Technology and Economic Development'],
  ['ECN 450', 'Project Analysis'],
  ['ECN 470', 'International Finance'],
]);

function economicsCurriculum(isBusiness) {
  const route = isBusiness ? 'BBA students' : 'non-business students';
  const compulsory = [
    ['ECN 304', 'Microeconomics I'],
    ['ECN 305', 'Macroeconomics I'],
  ];
  if (!isBusiness) compulsory.unshift(['ECN 201', 'Principles of Microeconomics'], ['ECN 202', 'Principles of Macroeconomics']);

  return reference(economicsSource, `The dated Economics minor checklist for ${route} for the selected intake.`, [
    {
      id: 'economics-required', title: 'Compulsory courses', credits: isBusiness ? 6 : 12, rule: 'all',
      note: `IUB publishes this route for ${route}.`,
      courses: courses(compulsory),
    },
    {
      id: 'economics-elective', title: 'Economics electives', credits: isBusiness ? 9 : 3, rule: 'choose',
      courses: economicsElectives,
    },
  ]);
}

const literature = reference(englishSource, 'The Department of English and Modern Languages’ dated Literature minor checklist for this major and admission term.', [
  {
    id: 'literature-required', title: 'Compulsory courses', credits: 6, rule: 'all',
    note: 'The published selection rule is for students outside English majors.',
    courses: courses([
      ['ENG 201', 'Introduction to English Literature'],
      ['ENG 203', 'Understanding Poetry'],
    ]),
  },
  {
    id: 'literature-electives', title: 'Literature electives', credits: 9, rule: 'choose',
    courses: courses([
      ['ENG 204', 'Varieties of Prose'],
      ['ENG 305', 'Introduction to Drama'],
      ['ENG 306', 'Romantic Poetry'],
      ['ENG 311', 'English Literature: Chaucer to Fielding'],
      ['ENG 312', 'English Literature: The Victorians'],
      ['ENG 313', 'English Literature: The Twentieth Century'],
      ['ENG 314', 'American Literature: Bradford to Dickinson'],
      ['ENG 315', 'American Literature: Twain to Mukherjee'],
      ['ENG 316', 'Shakespeare and His Contemporaries'],
      ['ENG 405', 'South Asian Fiction in English'],
      ['ENG 414', 'Other Literatures in English'],
      ['ENG 416', 'Women and Literature'],
    ]),
  },
]);

const englishTeaching = reference(englishSource, 'The Department of English and Modern Languages’ dated English Language Teaching minor checklist for this major and admission term.', [
  {
    id: 'elt-required', title: 'Compulsory course', credits: 3, rule: 'all',
    note: 'The published selection rule is for students outside English majors.',
    courses: courses([['ELT 201', 'English Language']]),
  },
  {
    id: 'elt-electives', title: 'English Language Teaching electives', credits: 12, rule: 'choose',
    courses: courses([
      ['ELT 303', 'Second Language Acquisition'],
      ['ELT 304', 'English Language Teaching: Approaches and Methods'],
      ['ELT 312', 'Syllabuses and Course Design'],
      ['ELT 411', 'Teaching and Learning Grammar'],
      ['ELT 414', 'Teaching Reading and Writing Skills'],
      ['ELT 416', 'Testing'],
    ]),
  },
]);

const linguistics = reference(englishSource, 'The Department of English and Modern Languages’ dated Linguistics minor checklist specifying the mandatory courses and how to select the remaining credits.', [
  {
    id: 'linguistics-listed', title: 'Linguistics courses', rule: 'observed',
    note: 'The catalog states 15 credits and lists nine courses. It gives the two course tables the same heading and does not specify the selection rule.',
    courses: courses([
      ['ELT 201', 'English Language'],
      ['ELT 301', 'Introduction to Linguistics'],
      ['LIN 311', 'Phonetics and Phonology'],
      ['LIN 312', 'Morphology and Lexicology'],
      ['LIN 313', 'Syntax'],
      ['LIN 314', 'Semantics'],
      ['LIN 411', 'Sociolinguistics'],
      ['LIN 412', 'Psycholinguistics'],
      ['LIN 413', 'Historical Linguistics'],
    ]),
  },
]);

export function getAdditionalMinorCurriculum(minorId, majorId, schoolId) {
  const isBusiness = schoolId === 'sbe' && majorId !== 'economics';
  if (minorId === 'mis') return majorId === 'csc' ? misCsc : misGeneral;
  if (minorId === 'marketing') return marketingCurriculum(isBusiness);
  if (minorId === 'astronomy-astrophysics') return astronomy;
  if (minorId === 'accounting') return accountingCurriculum(isBusiness);
  if (minorId === 'economics') return economicsCurriculum(isBusiness);
  if (minorId === 'english-literature') return literature;
  if (minorId === 'english-teaching') return englishTeaching;
  if (minorId === 'linguistics') return linguistics;
  return undefined;
}
