export const universitySources = {
  schools: 'https://iub.ac.bd/academics/schools',
  undergraduatePrograms: 'https://iub.ac.bd/academics/undergraduate-programs',
  studentGuide: 'https://iub.ac.bd/document/IUB%20International%20Student%20Guide%202024-25.pdf',
  greenBook2021: 'https://ar.iub.edu.bd/handle/11348/539',
}

const cseSource = 'https://iub.ac.bd/academics/departments/cse/programs/undergraduate-programs/bsc-in-computer-science-and-engineering-cse'
const economicsSource = 'https://iub.ac.bd/academics/departments/economics/programs/undergraduate-programs/bachelor-of-science-bsc-in-economics'
const marketingSource = 'https://iub.ac.bd/academics/undergraduate-programs/bba-in-marketing'
const misSource = 'https://iub.ac.bd/academics/departments/mis/programs/undergraduate-programs/bba-in-management-information-system-mis'
const englishTeachingSource = 'https://iub.ac.bd/academics/undergraduate-programs/ba-in-english-language-teaching'
const lifeSciencesSource = 'https://iub.ac.bd/academics/departments/lifesci'
const liberalArtsSource = 'https://iub.ac.bd/academics/schools/slass/about-slass/the-slass'

function program(id, name, shortName, { source = universitySources.studentGuide, curricula = [] } = {}) {
  return { id, name, shortName, source, curricula }
}

function curriculum(name, from, to, source, summary) {
  return { name, from, to, source, summary, status: 'verified' }
}

export const schools = [
  {
    id: 'sets',
    name: 'School of Engineering, Technology and Sciences',
    programs: [
      program('csc', 'B.Sc. in Computer Science (CSC)', 'Computer Science (CSC)', {
        curricula: [
          {
            name: 'Autumn 2021 curriculum',
            from: '2021-Autumn',
            to: '2021-Autumn',
            source: universitySources.greenBook2021,
            summary: 'IUB’s Autumn 2021 Green Book lists foundation requirements and course offerings. The complete Computer Science checklist and later changes for this intake still need confirmation.',
            status: 'unverified',
          },
        ],
      }),
      program('cse', 'B.Sc. in Computer Science & Engineering (CSE)', 'Computer Science & Engineering (CSE)', {
        source: cseSource,
        curricula: [
          curriculum('Curriculum 01', '2024-Spring', null, cseSource, 'IUB’s Spring 2024 catalog lists a 136-credit program with foundation courses, core courses, technical electives, and three major projects.'),
          curriculum('Curriculum 2', null, '2023-Autumn', cseSource, 'IUB lists this Computer Science & Engineering catalog for intakes through Autumn 2023.'),
        ],
      }),
      program('cen', 'B.Sc. in Computer Engineering (CEN)', 'Computer Engineering (CEN)'),
      program('eee', 'B.Sc. in Electrical & Electronic Engineering (EEE)', 'Electrical & Electronic Engineering (EEE)'),
      program('ete', 'B.Sc. in Electronic and Telecommunication Engineering (ETE)', 'Electronic and Telecommunication Engineering (ETE)', { source: 'https://www.eee.iub.ac.bd/BSc%20in%20ETE%20Curriculum%20%282016%20-%20date%29.pdf' }),
      program('mathematics', 'B.Sc. in Mathematics', 'Mathematics'),
      program('physics', 'B.Sc. in Physics', 'Physics'),
    ],
  },
  {
    id: 'sbe',
    name: 'School of Business and Entrepreneurship',
    programs: [
      program('accounting', 'BBA in Accounting', 'Accounting'),
      program('economics', 'B.Sc. in Economics', 'Economics', {
        source: economicsSource,
        curricula: [
          curriculum('Catalogue 3', '2025-Autumn', null, economicsSource, 'IUB’s Autumn 2025 catalog lists 130–131 credits, including economics core and electives, a minor, and a thesis or internship pathway.'),
          curriculum('Catalogue 2', '2023-Spring', '2025-Summer', economicsSource, 'IUB lists this Economics catalog for Spring 2023 through Summer 2025 intakes.'),
          curriculum('Catalogue 1', null, '2022-Autumn', economicsSource, 'IUB lists this Economics catalog for intakes through Autumn 2022.'),
        ],
      }),
      program('finance', 'BBA in Finance', 'Finance'),
      program('management', 'BBA in General Management', 'General Management'),
      program('hrm', 'BBA in Human Resource Management', 'Human Resource Management', { source: 'https://iub.ac.bd/academics/departments/hrm/programs/undergraduate-program' }),
      program('international-business', 'BBA in International Business', 'International Business'),
      program('mis', 'BBA in Management Information Systems', 'Management Information Systems (MIS)', { source: misSource }),
      program('marketing', 'BBA in Marketing', 'Marketing', {
        source: marketingSource,
        curricula: [
          curriculum('Curriculum 3', '2025-Autumn', null, marketingSource, 'IUB’s Autumn 2025 catalog lists 130–131 credits across foundation, business core, the Marketing concentration, a minor, and an internship or research project.'),
          curriculum('Curriculum 2', '2023-Spring', '2025-Summer', marketingSource, 'IUB’s Marketing catalog lists Curriculum 2 starting in Spring 2023, followed by Curriculum 3 in Autumn 2025.'),
          curriculum('Curriculum 1', null, '2022-Autumn', marketingSource, 'IUB lists this Marketing curriculum for intakes through Autumn 2022.'),
        ],
      }),
      program('supply-chain-management', 'BBA in Supply Chain Management', 'Supply Chain Management', { source: 'https://iub.ac.bd/academics/undergraduate-programs/bba-in-supply-chain-management' }),
    ],
  },
  {
    id: 'sels',
    name: 'School of Environment and Life Sciences',
    programs: [
      program('biochemistry', 'B.Sc. in Biochemistry & Biotechnology', 'Biochemistry & Biotechnology', { source: lifeSciencesSource }),
      program('environmental-science', 'B.Sc. in Environmental Science and Management', 'Environmental Science and Management'),
      program('microbiology', 'B.Sc. in Microbiology', 'Microbiology', { source: lifeSciencesSource }),
    ],
  },
  {
    id: 'slass',
    name: 'School of Liberal Arts and Social Sciences',
    programs: [
      program('anthropology', 'BSS in Anthropology', 'Anthropology', { source: liberalArtsSource }),
      program('english-teaching', 'BA in English Language Teaching', 'English Language Teaching', { source: englishTeachingSource }),
      program('english-literature', 'BA in English Literature', 'English Literature', { source: 'https://iub.ac.bd/academics/departments/english/programs/undergraduate-programs' }),
      program('global-studies', 'BSS in Global Studies and Governance', 'Global Studies and Governance', { source: 'https://iub.ac.bd/academics/departments/global-studies-and-governance' }),
      program('media', 'BSS in Media and Communication', 'Media and Communication', { source: 'https://iub.ac.bd/academics/departments/mediacomm/programs/all-courses' }),
      program('sociology', 'BSS in Sociology', 'Sociology', { source: liberalArtsSource }),
    ],
  },
  {
    id: 'law',
    name: 'School of Law',
    programs: [
      program('llb', 'LL.B. (Hons.)', 'Law', { source: 'https://iub.ac.bd/academics/schools/sl/programs/undergraduate-programs/llb-hons' }),
    ],
  },
  {
    id: 'spph',
    name: 'School of Pharmacy and Public Health',
    programs: [
      program('pharmacy', 'Bachelor of Pharmacy (B.Pharm.)', 'Pharmacy'),
    ],
  },
]
