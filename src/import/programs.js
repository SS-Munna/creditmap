// IUB program pages and how they map to CreditMap's programs and minors.
export const pageUrl = (slug) => `https://iub.ac.bd/academics/undergraduate-programs/${slug}`;

// Published data only. Draft endpoints are never used as evidence.
export function apiUrl(slug) {
  const url = `https://iub.ac.bd/api/academics/undergraduate-programs/${slug}`;
  if (/draft/i.test(url)) throw new Error('Draft data is not evidence.');
  return url;
}

// `minors` maps a minor section on the page to a CreditMap minor ID.
export const iubPrograms = [
  { slug: 'bsc-in-computer-science-csc', programId: 'csc' },
  { slug: 'bsc-in-computer-science-and-engineering-cse', programId: 'cse' },
  { slug: 'bsc-in-computer-engineering-cen', programId: 'cen' },
  { slug: 'bachelor-of-science-bsc-in-electrical-and-electronic-engineering', programId: 'eee' },
  { slug: 'bsc-in-electronic-and-telecommunication-engineering', programId: 'ete' },
  { slug: 'bachelor-of-science-bsc-in-mathematics', programId: 'mathematics' },
  { slug: 'bsc-in-physics', programId: 'physics' },
  { slug: 'bachelor-of-business-administration-bba-in-accounting', programId: 'accounting', minors: [{ id: 'accounting', match: /minor in accounting/i }] },
  { slug: 'bachelor-of-science-bsc-in-economics', programId: 'economics', minors: [{ id: 'economics', match: /minor in economics/i }] },
  { slug: 'bba-in-finance', programId: 'finance', minors: [{ id: 'finance', match: /minor in finance/i }] },
  { slug: 'bachelor-of-business-administration-bba-in-general-management', programId: 'management', minors: [{ id: 'management', match: /minor in general management/i }] },
  { slug: 'bba-in-human-resource-management-hrm', programId: 'hrm', minors: [{ id: 'hrm', match: /minor in human resource/i }] },
  { slug: 'bba-in-international-business', programId: 'international-business', minors: [{ id: 'international-business', match: /minor in international business/i }] },
  { slug: 'bba-in-management-information-system-mis', programId: 'mis', minors: [{ id: 'mis', match: /minor.*management information/i }] },
  { slug: 'bba-in-marketing', programId: 'marketing', minors: [{ id: 'marketing', match: /minor in marketing/i }] },
  { slug: 'bba-in-supply-chain-management', programId: 'supply-chain-management', minors: [{ id: 'supply-chain-management', match: /minor.*supply chain/i }] },
  { slug: 'bsc-biochemistry-and-biotechnology', programId: 'biochemistry' },
  { slug: 'bsc-in-environmental-science-and-management', programId: 'environmental-science' },
  { slug: 'bsc-microbiology', programId: 'microbiology' },
  { slug: 'bss-in-anthropology', programId: 'anthropology' },
  { slug: 'ba-in-english-language-teaching', programId: 'english-teaching' },
  { slug: 'ba-in-english-literature', programId: 'english-literature' },
  { slug: 'bss-in-global-studies-and-governance', programId: 'global-studies' },
  { slug: 'bachelor-of-social-science-bss-in-media-and-communication', programId: 'media', minors: [{ id: 'media', match: /minor in media/i }] },
  { slug: 'bss-in-sociology', programId: 'sociology', minors: [{ id: 'sociology', match: /sociology minor/i }] },
  { slug: 'llb-hons', programId: 'llb' },
  { slug: 'bachelor-of-pharmacy-bpharm', programId: 'pharmacy' },
];
