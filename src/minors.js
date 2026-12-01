const businessPrograms = 'https://iub.ac.bd/academics/schools/sbe/programs/undergraduate-programs';
const studentGuide = 'https://iub.ac.bd/document/IUB%20International%20Student%20Guide%202024-25.pdf#page=8';
const environmentalCatalog = 'https://iub.ac.bd/academics/departments/envsci/programs/undergraduate-programs/bsc-in-environmental-science-and-management';
const englishCatalog = 'https://iub.ac.bd/academics/undergraduate-programs/ba-in-english-language-teaching';
const socialSciencesNews = 'https://iub.ac.bd/news-and-events/news-archive/2026-February/699eb272eb03e1d5fbd65e4c';
const computingSyllabus = 'https://www.secs.iub.edu.bd/cse/pdf/new_syllabus_csc_ce.pdf';
const archivedComputingNotice = 'https://www.iub.edu.bd/files/vacancy/lecturer%2Ccse.pdf#page=2';
const ugcReport = 'https://media.prothomalo.com/prothomalo-bangla/2022-02/e7c9c1d0-9afc-44cc-9d5d-52382bdb8636/45176c67-c4d1-45e7-af26-b2037d31c971.pdf';
const environmentalNote = 'IUB’s published catalog lists 15 credits for students outside the Department of Environmental Science and Management.';

const archivedComputingMinors = [
  ['computer-vision', 'Computer Vision'],
  ['cyber-security-it-forensic', 'Cyber Security & IT Forensic'],
  ['machine-learning', 'Machine Learning'],
  ['network-administration', 'Network Administration'],
  ['robotics-intelligent-machine', 'Robotics & Intelligent Machine'],
  ['software-engineering', 'Software Engineering'],
].map(([id, name]) => ({
  id,
  name,
  source: archivedComputingNotice,
  note: 'An archived IUB notice lists this as a CSE minor specialization. Check your iRAS declaration for its current status.',
}));

const minorCatalog = [
  {
    school: 'Business and Entrepreneurship',
    minors: [
      {
        id: 'accounting', name: 'Accounting',
        source: 'https://iub.ac.bd/academics/departments/accounting/programs/undergraduate-programs/bachelor-of-business-administration-bba-in-accounting',
        note: 'IUB publishes separate routes for BBA and non-BBA students.',
      },
      {
        id: 'economics', name: 'Economics',
        source: 'https://iub.ac.bd/academics/departments/economics/programs/undergraduate-programs/bachelor-of-science-bsc-in-economics',
        note: 'IUB publishes separate 15-credit routes for BBA and non-business students.',
      },
      { id: 'finance', name: 'Finance', source: businessPrograms },
      { id: 'management', name: 'General Management', source: businessPrograms },
      { id: 'hrm', name: 'Human Resource Management', source: businessPrograms },
      { id: 'international-business', name: 'International Business', source: businessPrograms },
      {
        id: 'mis', name: 'Management Information Systems (MIS)',
        source: 'https://iub.ac.bd/academics/departments/mis/programs/undergraduate-programs/bba-in-management-information-system-mis',
        note: 'IUB publishes different course lists for business students, other majors, and Computer Science students.',
      },
      {
        id: 'marketing', name: 'Marketing',
        source: 'https://iub.ac.bd/academics/undergraduate-programs/bba-in-marketing',
        note: 'IUB publishes a separate route for Economics and students outside the business school.',
      },
      {
        id: 'supply-chain-management', name: 'Supply Chain Management',
        source: 'https://iub.ac.bd/academics/undergraduate-programs/bba-in-supply-chain-management',
        note: 'IUB publishes this minor in its catalog from Autumn 2026.',
      },
    ],
  },
  {
    school: 'Engineering, Technology and Sciences',
    minors: [
      {
        id: 'astronomy-astrophysics', name: 'Astronomy & Astrophysics', source: 'https://cassa.bd/aac/minor/',
        note: 'IUB lists 15 credits and requires a natural sciences background and a CGPA of at least 2.5 to enroll.',
      },
      { id: 'cen', name: 'Computer Engineering', source: `${computingSyllabus}#page=15`, note: 'IUB lists this minor in an archived engineering syllabus.' },
      { id: 'csc', name: 'Computer Science', source: `${computingSyllabus}#page=3`, note: 'IUB lists different routes in its archived Computer Science syllabus.' },
      {
        id: 'computer-science-big-data', name: 'Computer Science (Big Data and High-Performance Computing)',
        source: 'https://iub.ac.bd/news-and-events/news-archive/2026-May',
        note: 'IUB reports a Finance student with this minor. Check your own eligibility in iRAS.',
      },
      {
        id: 'ete', name: 'Electronic and Telecommunication Engineering',
        source: 'https://www.eee.iub.ac.bd/BSc%20in%20EEE%20Curriculum%20%282016%20-%20date%29.pdf#page=8',
        note: 'IUB’s archived Electrical & Electronic Engineering curriculum lists this minor for EEE students.',
      },
      { id: 'mathematics', name: 'Mathematics', source: studentGuide },
      { id: 'physics', name: 'Physics', source: studentGuide },
    ],
  },
  {
    school: 'Environment and Life Sciences',
    minors: [
      {
        id: 'environmental-management', name: 'Environmental Management', source: environmentalCatalog,
        excludedMajors: ['environmental-science'], note: environmentalNote,
      },
      { id: 'environmental-science', name: 'Environmental Science', source: environmentalCatalog, note: environmentalNote },
    ],
  },
  {
    school: 'Liberal Arts and Social Sciences',
    minors: [
      { id: 'anthropology', name: 'Anthropology', source: socialSciencesNews },
      { id: 'english-teaching', name: 'English Language Teaching (ELT)', source: englishCatalog },
      {
        id: 'global-studies', name: 'Global Studies and Governance',
        source: 'https://iub.ac.bd/academics/departments/gsg/student-activities/study-tour',
      },
      { id: 'linguistics', name: 'Linguistics', source: englishCatalog },
      { id: 'english-literature', name: 'Literature', source: englishCatalog },
      { id: 'media', name: 'Media and Communication', source: socialSciencesNews },
    ],
  },
  {
    school: 'Archived minor listings',
    minors: [
      ...archivedComputingMinors,
      {
        id: 'investment-management', name: 'Investment Management', source: `${ugcReport}#page=562`,
        note: 'The University Grants Commission records a historical approval for this minor within the BBA program.',
      },
      {
        id: 'sociology', name: 'Sociology', source: `${ugcReport}#page=563`,
        note: 'The University Grants Commission records a historical approval for this minor.',
      },
    ],
  },
];

export function minorGroupsFor(majorId) {
  if (!majorId) return [];

  return minorCatalog.map(({ school, minors }) => ({
    school,
    minors: minors.filter(({ id, excludedMajors }) => id !== majorId && !excludedMajors?.includes(majorId)),
  })).filter(({ minors }) => minors.length > 0);
}
