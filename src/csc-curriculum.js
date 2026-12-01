const autumn2021GreenBook = 'https://ar.iub.edu.bd/bitstream/handle/11348/539/GreenBookau21.pdf?sequence=1';
const earlierCscSyllabus = 'https://www.secs.iub.edu.bd/cse/pdf/new_syllabus_csc_ce.pdf#page=2';
const currentCatalog = {
  label: 'IUB Computer Science · published Curriculum 1',
  url: 'https://iub.ac.bd/academics/undergraduate-programs/bsc-in-computer-science-csc',
};

function courses(rows) {
  return rows.map(([code, title, credits = 3]) => ({ code, title, credits }));
}

const autumn2021 = {
  groups: [
    {
      id: 'csc-21-communication',
      title: 'Communication skills',
      rule: 'all',
      credits: 9,
      note: 'The Green Book specifies ENG 101, ENG 102 and ENG 105 in successive semesters.',
      courses: courses([
        ['ENG 101', 'Listening and Speaking Skills'],
        ['ENG 102', 'English Reading Skills'],
        ['ENG 105', 'Business English'],
      ]),
    },
    {
      id: 'csc-21-computer-skills',
      title: 'Computer skills',
      rule: 'all',
      credits: 4,
      note: 'The Green Book specifies this course and lab for students in SETS.',
      courses: courses([
        ['CSC 101', 'Introduction to Computer Science'],
        ['CSC 101L', 'Introduction to Computer Science Lab', 1],
      ]),
    },
    {
      id: 'csc-21-social-science',
      title: 'Social sciences',
      rule: 'choose',
      credits: 6,
      note: 'Complete two eligible 3-credit courses. The Green Book lists ECN 201 for SBE majors.',
      courses: courses([
        ['ANT 101', 'Introduction to Anthropology'],
        ['CMN 201', 'Introduction to Communication'],
        ['ECN 200', 'Introduction to Economics'],
        ['HEA 101', 'Health and Society'],
        ['SOC 101', 'Introduction to Sociology'],
        ['SOC 202', 'Social Psychology'],
        ['SOC 301', 'Social Science Research Method'],
        ['SOC 310', 'Sociology of Organization'],
      ]),
    },
    {
      id: 'csc-21-humanities',
      title: 'Humanities',
      rule: 'choose',
      credits: 6,
      note: 'Complete BDS 109, BLA 101, BPH 101 or NCH 101 and one other distinct Humanities course.',
      options: { requiredFrom: ['BDS 109', 'BLA 101', 'BPH 101', 'NCH 101'], requiredFromCredits: 3 },
      courses: courses([
        ['AAT 101', 'Art and Aesthetics'],
        ['BDS 109', 'Bangladesh 1971 through the Lenses'],
        ['BLA 101', 'Bangla Literature & Art'],
        ['BNG 201', 'Bangla Literatures'],
        ['BPH 101', 'Bangladesh Political History'],
        ['CHI 101', 'Elementary Chinese-I'],
        ['FRN 101', 'Elementary French'],
        ['GSG 101', 'Introduction to Global Studies'],
        ['HST 103', 'History and Civilization'],
        ['KRN 112', 'Korean Cinema and Society'],
        ['MUS 101', 'Music Appreciation'],
        ['MUS 102', 'Nazrul and Abbasuddin’s Contribution'],
        ['NCH 101', 'National Culture and Heritage I'],
        ['PHL 101', 'Introduction to Philosophy'],
        ['PHL 206', 'Philosophy of Religion'],
      ]),
    },
    {
      id: 'csc-21-field-experience',
      title: 'Live-in-Field Experience',
      rule: 'all',
      credits: 3,
      courses: courses([['LFE 201', 'Live-in-Field Experience']]),
    },
    {
      id: 'csc-21-listed-courses',
      title: 'CSC courses in the Autumn 2021 schedule',
      rule: 'observed',
      note: 'The schedule verifies these course offerings. Their placement in the degree requires the CSC checklist for this intake.',
      courses: courses([
        ['CSC 121', 'Introduction to Computer Programming Language'],
        ['CSC 121L', 'Lab for CSC 121', 1],
        ['CSC 201', 'Discrete Mathematics'],
        ['CSC 203', 'Data Structure'],
        ['CSC 203L', 'Data Structure Lab', 1],
        ['CSC 204', 'Digital Logic Design'],
        ['CSC 204L', 'Digital Logic Design Lab', 1],
        ['CSC 212', 'Microprocessor Interfacing & Assembly Language'],
        ['CSC 212L', 'Microprocessor Interfacing & Assembly Language Lab', 1],
        ['CSC 301', 'Finite Automata and Computability'],
        ['CSC 305', 'Object Oriented Programming'],
        ['CSC 305L', 'Object Oriented Programming Lab', 1],
        ['CSC 306', 'Algorithms'],
        ['CSC 306L', 'Algorithms Lab', 1],
        ['CSC 311', 'Computer Organization & Architecture'],
        ['CSC 317', 'Numerical Methods'],
        ['CSC 317L', 'Numerical Methods Lab', 1],
        ['CSC 401', 'Database Management'],
        ['CSC 401L', 'Database Management Lab', 1],
        ['CSC 405', 'System Analysis and Design'],
        ['CSC 411', 'Compiler Construction'],
        ['CSC 412', 'Wireless Networking & Mobile Communication'],
        ['CSC 413', 'Design of Operating System'],
        ['CSC 417', 'Data Mining and Warehouse'],
        ['CSC 425', 'Artificial Intelligence'],
        ['CSC 426', 'Introduction to Robotics'],
        ['CSC 430', 'Data Communication & Computer Networks'],
        ['CSC 430L', 'Data Communication & Computer Networks Lab', 1],
        ['CSC 445', 'Software Engineering'],
        ['CSC 450', 'Cryptography and Network Security'],
        ['CSC 453', 'Software Requirement Engineering'],
        ['CSC 455', 'Web Application & Internet'],
        ['CSC 458', 'Software Quality and Testing'],
        ['CSC 460', 'Mobile Application Development'],
        ['CSC 471', 'Introduction to High Performance Computing'],
        ['CSC 490', 'Special Topics in Computer Science & Engineering'],
        ['CSC 498', 'Senior Project', 6],
        ['CSC 499', 'Internship Program'],
      ]),
    },
  ],
  sources: [
    { label: 'Autumn 2021 Green Book · foundation requirements', url: `${autumn2021GreenBook}#page=16` },
    { label: 'Autumn 2021 Green Book · CSC course schedule', url: `${autumn2021GreenBook}#page=32` },
    { label: 'Archived IUB CSC syllabus · cohort unspecified', url: earlierCscSyllabus },
  ],
  missing: [
    'The CSE Department’s B.Sc. in Computer Science (CSC) Degree Requirement Completion Form or approved curriculum for Autumn 2021 entrants. It must confirm the exact Numeracy and Natural Sciences courses, CSC core and elective groups, project or internship pathway, and total graduation credits.',
  ],
};

const publishedNumeracy = {
  id: 'csc-published-numeracy', title: 'Numeracy', rule: 'all', scope: 'reference', credits: 6,
  courses: courses([
    ['MAT 104', 'Calculus and Analytical Geometry'],
    ['MAT 212', 'Probability & Statistics for Science and Engineering'],
  ]),
};

const publishedNaturalSciences = {
  id: 'csc-published-natural-sciences', title: 'Natural sciences', rule: 'all', scope: 'reference', credits: 8,
  courses: courses([
    ['PHY 101', 'University Physics I'],
    ['PHY 101L', 'University Physics I Lab', 1],
    ['PHY 102', 'University Physics II'],
    ['PHY 102L', 'University Physics II Lab', 1],
  ]),
};

const publishedCore = {
  id: 'csc-published-core', title: 'Listed CSC core courses', rule: 'all', scope: 'reference', credits: 56,
  note: 'The program structure requires 59 core credits. The courses in its table add up to 56 credits.',
  courses: courses([
    ['CSC 100', 'Introduction to Basic Programming', 0],
    ['CSC 201', 'Discrete Mathematics'],
    ['CSC 203', 'Data Structure'],
    ['CSC 203L', 'Data Structure Lab', 1],
    ['CSC 204', 'Digital Logic Design'],
    ['CSC 204L', 'Digital Logic Design Lab', 1],
    ['CSC 212', 'Microprocessor Interfacing and Assembly Language'],
    ['CSC 212L', 'Labwork for CSC 212', 1],
    ['CSC 301', 'Finite Automata and Computability'],
    ['CSC 305', 'Object-Oriented Programming'],
    ['CSC 305L', 'Labwork for CSC 305', 1],
    ['CSC 306', 'Algorithms'],
    ['CSC 306L', 'Algorithms Lab', 1],
    ['CSC 311', 'Computer Organization and Architecture'],
    ['CSC 317', 'Numerical Methods'],
    ['CSC 317L', 'Labwork for CSC 317', 1],
    ['CSC 401', 'Database Management'],
    ['CSC 401L', 'Database Management Lab', 1],
    ['CSC 411', 'Compiler Construction'],
    ['CSC 413', 'Design of Operating System'],
    ['CSC 430', 'Data Communication and Networking'],
    ['CSC 430L', 'Data Communication and Networking Lab', 1],
    ['CSC 455', 'Web Applications and Internet'],
    ['MAT 203', 'Linear Algebra'],
    ['MAT 301', 'Ordinary Differential Equations'],
  ]),
};

const publishedElectives = {
  id: 'csc-published-electives', title: 'CSC major electives', rule: 'choose', scope: 'reference', credits: 12,
  note: 'The catalog’s elective table specifies four 3-credit courses.',
  courses: courses([
    ['CSC 330', 'Data Communication'],
    ['CSC 403', 'Network Management'],
    ['CSC 404', 'Embedded Systems'],
    ['CSC 405', 'MIS and Systems Analysis'],
    ['CSC 408', 'Advanced Computer Network'],
    ['CSC 409', 'Optical Fiber Communication'],
    ['CSC 412', 'Wireless Networking & Mobile Communication'],
    ['CSC 414', 'Database Systems Implementation'],
    ['CSC 416', 'Distributed Database Systems'],
    ['CSC 417', 'Data Mining and Warehouse'],
    ['CSC 418', 'E-commerce and Web Database'],
    ['CSC 419', 'Advanced Database Management Systems'],
    ['CSC 420', 'Image Processing and Pattern Recognition'],
    ['CSC 421', 'Machine Learning'],
    ['CSC 422', 'Pattern Recognition'],
    ['CSC 423', 'Theory of Fuzzy Systems'],
    ['CSC 424', 'Neural Networks'],
    ['CSC 425', 'Artificial Intelligence'],
    ['CSC 426', 'Introduction to Robotics'],
    ['CSC 431', 'Advanced Object Oriented Programming'],
    ['CSC 434', 'Advance Programming in UNIX'],
    ['CSC 437', 'Theory of Computation & Automata'],
    ['CSC 440', 'Computer Simulation and Modeling'],
    ['CSC 441', 'Instrumentation & Measurements'],
    ['CSC 443', 'Digital Signal Processing'],
    ['CSC 444', 'Digital Electronics and Pulse Techniques'],
    ['CSC 445', 'Software Engineering'],
    ['CSC 447', 'Computer Peripherals & Interfacing'],
    ['CSC 449', 'Fault Tolerant System'],
    ['CSC 450', 'Computer and Network Security'],
    ['CSC 452', 'Software Marketing'],
    ['CSC 453', 'Software Requirement Engineering'],
    ['CSC 454', 'Software Engineering Process Management'],
    ['CSC 456', 'Business Process Reengineering'],
    ['CSC 457', 'Project Management'],
    ['CSC 458', 'Software Quality and Testing'],
    ['CSC 459', 'Software Architecture and Component-Based Design'],
    ['CSC 460', 'Multimedia Systems'],
    ['CSC 461', 'Advance Topics for Application Development'],
    ['CSC 463', 'IT Forensic'],
    ['CSC 465', 'E-commerce & Web Applications'],
    ['CSC 470', 'Introduction to Parallel Programming'],
    ['CSC 475', 'VLSI Design & Testing'],
    ['CSC 480', 'Computer Vision'],
    ['CSC 485', 'Telecommunication Engineering'],
    ['CSC 490', 'Special Topic in Computer Science'],
  ]),
};

const publishedProjects = {
  id: 'csc-published-project', title: 'Internship or senior project', rule: 'observed', scope: 'reference',
  note: 'IUB lists a 6-credit project and a 3-credit internship. The semester grid lists an additional major elective in the same slot. The department must confirm when that elective is required.',
  courses: courses([
    ['CSC 498', 'Senior Project', 6],
    ['CSE 499', 'Internship Program'],
  ]),
};

const publishedFoundation = [
  {
    id: 'csc-published-communication', title: 'Communication skills', rule: 'all', credits: 9,
    courses: courses([
      ['ENG 101', 'English Listening and Speaking Skills'],
      ['ENG 102', 'English Reading Skills'],
      ['ENG 105', 'Business English'],
    ]),
  },
  {
    id: 'csc-published-computing', title: 'Computing course listings', rule: 'observed',
    note: 'The catalog table lists CSC 121 and CSC 121L. The semester grid lists CSC 101 and CSC 101L.',
    courses: courses([
      ['CSC 121', 'Introduction to Computer Programming'],
      ['CSC 121L', 'Introduction to Computer Programming Lab', 1],
      ['CSC 101', 'Introduction to Computer Science'],
      ['CSC 101L', 'Introduction to Computer Science Lab', 1],
    ]),
  },
  {
    id: 'csc-published-social-science', title: 'Social sciences', rule: 'choose', credits: 6,
    courses: courses([
      ['ANT 101', 'Introduction to Anthropology'],
      ['HEA 101', 'Health and Society'],
      ['SOC 202', 'Social Psychology'],
      ['SOC 101', 'Introductory Sociology'],
      ['ECN 200', 'Introduction to Economics'],
      ['CMN 201', 'Introduction to Communication'],
    ]),
  },
  {
    id: 'csc-published-humanities', title: 'Humanities', rule: 'choose', credits: 6,
    courses: courses([
      ['NCH 101', 'National Culture & Heritage I'],
      ['BPH 101', 'Bangladesh Political History'],
      ['BLA 101', 'Bangla Literature and Art'],
      ['HST 103', 'History & Civilization'],
      ['AAT 101', 'Art and Aesthetics'],
      ['MUS 101', 'Music Appreciation'],
      ['FRN 101', 'Elementary French I'],
      ['PHL 101', 'Introduction to Philosophy'],
      ['PHL 206', 'Philosophy of Religion'],
      ['CHI 101', 'Elementary Chinese-I'],
    ]),
  },
  {
    id: 'csc-published-lfe', title: 'Live-in-Field Experience', rule: 'all', credits: 3,
    note: 'IUB includes LFE 201 in the semester plan.',
    courses: courses([['LFE 201', 'Live-in-Field Experience']]),
  },
];

const catalogDiscrepancies = 'The public CSC page gives 134 credits in the program structure and 131 in the semester grid. The dated degree checklist must reconcile the core list, computing codes, and project or internship credits.';

export const cscPublished = {
  scope: 'reference',
  label: 'Undated IUB CSC catalog',
  publishedTotal: 134,
  groups: [
    ...publishedFoundation,
    publishedNumeracy,
    publishedNaturalSciences,
    publishedCore,
    publishedElectives,
    publishedProjects,
  ],
  sources: [currentCatalog],
  missing: [
    'A dated IUB Computer Science Degree Requirement Completion Form or approved checklist that states which requirements apply to this intake.',
    catalogDiscrepancies,
  ],
};

const autumn2021Projects = {
  ...publishedProjects,
  courses: [
    ...publishedProjects.courses.slice(0, 1),
    { ...publishedProjects.courses[1], aliases: ['CSC 499'] },
  ],
};

const autumn2021Electives = {
  ...publishedElectives,
  courses: publishedElectives.courses.map((course) => course.code === 'CSC 445'
    ? { ...course, aliases: ['CSC 451'] }
    : course),
};

const autumn2021ReferenceGroups = [
  publishedNumeracy,
  publishedNaturalSciences,
  publishedCore,
  autumn2021Electives,
  autumn2021Projects,
];

const publishedCourseCodes = new Set(autumn2021ReferenceGroups.flatMap(({ courses }) =>
  courses.flatMap(({ code, aliases = [] }) => [code, ...aliases])));
const scheduleGroup = autumn2021.groups.find(({ rule }) => rule === 'observed');

export const cscAutumn2021 = {
  scope: 'dated',
  label: 'Autumn 2021 Green Book · undated CSC catalog for the rest',
  publishedTotal: 134,
  groups: [
    ...autumn2021.groups.filter(({ rule }) => rule !== 'observed'),
    ...autumn2021ReferenceGroups,
    { ...scheduleGroup, title: 'Other CSC courses in the Autumn 2021 schedule', courses: scheduleGroup.courses.filter(({ code }) => !publishedCourseCodes.has(code)) },
  ],
  sources: [currentCatalog, ...autumn2021.sources],
  missing: [...autumn2021.missing, catalogDiscrepancies],
};
