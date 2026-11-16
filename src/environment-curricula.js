const departmentCatalog = {
  label: 'IUB Department of Environmental Science and Management catalog',
  url: 'https://iub.ac.bd/academics/departments/envsci/programs/undergraduate-programs/bsc-in-environmental-science-and-management',
};

const autumn2021 = {
  label: 'IUB Autumn 2021 Green Book',
  url: 'https://ar.iub.edu.bd/handle/11348/539',
};

const degradation = {
  code: 'ENV 207',
  title: 'Environmental Degradation and Pollution',
  credits: 3,
  aliases: ['ENV 206'],
};

const managementSystem = { code: 'ENV 316', title: 'Environmental Management System', credits: 3 };
const impactAssessment = { code: 'ENV 401', title: 'Environmental and Social Impact Assessment', credits: 3 };
const climateChange = {
  code: 'ENV 414',
  title: 'Climate Change: Adaptation and Mitigation',
  credits: 3,
  aliases: ['ENV 415'],
};

export const environmentMinors = {
  'environmental-management': {
    scope: 'reference',
    totalCredits: 15,
    sources: [departmentCatalog, autumn2021],
    missing: [
      'A dated DESM Environmental Management minor checklist for students in other majors, or written confirmation from DESM that the published checklist applies to this admission term.',
    ],
    groups: [
      {
        id: 'envm-required', title: 'Compulsory courses', credits: 9, rule: 'all',
        courses: [
          { code: 'ENV 212', title: 'Environmental Geography', credits: 3 },
          managementSystem,
          degradation,
        ],
      },
      {
        id: 'envm-elective-300', title: '300-level elective', credits: 3, rule: 'choose',
        courses: [
          { code: 'ENV 315', title: 'Air Pollution and Control', credits: 3 },
          { code: 'ENV 340', title: 'Advanced Geographic Information System', credits: 3 },
          { code: 'ENV 350', title: 'Coastal Ecology', credits: 3 },
        ],
      },
      {
        id: 'envm-elective-400', title: '400-level elective', credits: 3, rule: 'choose',
        courses: [impactAssessment, climateChange],
      },
    ],
  },
  'environmental-science': {
    scope: 'reference',
    totalCredits: 15,
    sources: [departmentCatalog],
    missing: [
      'A dated DESM Environmental Science minor checklist for students in other majors, or written confirmation from DESM that the published checklist applies to this admission term.',
    ],
    groups: [
      {
        id: 'envs-required', title: 'Compulsory courses', credits: 9, rule: 'all',
        courses: [
          { code: 'ENV 205', title: 'Energy and Environment', credits: 3 },
          { code: 'ENV 325', title: 'Waste Management', credits: 3 },
          degradation,
        ],
      },
      {
        id: 'envs-elective-300', title: '300-level elective', credits: 3, rule: 'choose',
        courses: [
          { code: 'ENV 301', title: 'Environmental Economics', credits: 3 },
          managementSystem,
          { code: 'ENV 318', title: 'Sustainable Development', credits: 3 },
        ],
      },
      {
        id: 'envs-elective-400', title: '400-level elective', credits: 3, rule: 'choose',
        courses: [
          climateChange,
          impactAssessment,
          { code: 'ENV 403', title: 'Environmental Toxicology', credits: 3 },
        ],
      },
    ],
  },
};
