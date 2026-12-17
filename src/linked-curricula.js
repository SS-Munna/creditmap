// Course rows are transcribed from the linked university catalogs.
const withCourses = (group, rows) => ({
  ...group,
  courses: rows.map(([code, title, credits]) => ({ code, title, credits })),
});

const management_1_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "all",
  credits: 6,
}, [
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
]);

const management_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CIS 101", "Fundamentals of Computer System", 3],
  ["CIS 101L", "Labwork for CIS101", 1],
]);

const management_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 101", "Mathematics - I", 3],
  ["MAT 211", "Probability & Statistics", 3],
]);

const management_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
]);

const management_1_social_required = withCourses({
  id: "social-required",
  title: "Required social science",
  rule: "all",
  credits: 3,
}, [
  ["ECN 201", "Principles of Microeconomics", 3],
]);

const management_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const management_1_humanities_bangladesh = withCourses({
  id: "humanities-bangladesh",
  title: "Bangladesh-related humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
]);

const management_1_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
]);

const management_1_lfe = withCourses({
  id: "lfe",
  title: "Live-in-field experience",
  rule: "all",
  credits: 3,
}, [
  ["LFE 201", "Live-in-Field Experience (Inter-Term Course)", 3],
]);

const management_1_business_core = withCourses({
  id: "business-core",
  title: "Business core",
  rule: "choose",
  credits: 42,
  confidence: "pattern",
  note: "IUB’s structure asks for 42 core credits, but its core table lists 15 courses (45 credits). CreditMap counts 42; ask the program office which course is optional.",
}, [
  ["ACN 201", "Principles of Accounting", 3],
  ["ACN 202", "Management Accounting", 3],
  ["BUS 201", "Introduction to Business", 3],
  ["BUS 202", "Business Mathematics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["FIN 201", "Introduction to Finance", 3],
  ["MKT 201", "Principles of Marketing", 3],
  ["MGT 201", "Principles of Management", 3],
  ["INB 301", "International Business", 3],
  ["HRM 301", "Introduction to Human Resource Management", 3],
  ["MGT 330", "Introduction to Product and Operation Management", 3],
  ["BUS 360", "Introduction to Business Law", 3],
  ["MIS 442", "Management Information System", 3],
  ["BUS 485", "Business Research Methods", 3],
  ["MGT 490", "Strategic Management", 3],
]);

const management_1_concentration_required = withCourses({
  id: "concentration-required",
  title: "General Management compulsory courses",
  rule: "all",
  credits: 18,
}, [
  ["MGT 301", "Organizational Behavior", 3],
  ["MGT 405", "Entrepreneurship & Small Business Management", 3],
  ["SCM 350", "Introduction to Supply Chain Management", 3],
  ["MGT 320", "Leadership Development", 3],
  ["SCM 450", "Total Quality Management", 3],
  ["SCM 470", "Innovation and Change Management", 3],
]);

const management_1_concentration_choice = withCourses({
  id: "concentration-choice",
  title: "General Management electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["MGT 381", "International Business", 3],
  ["SCM 340", "Management Science", 3],
  ["MGT 401", "Corporate Social Responsibility", 3],
  ["MGT 370", "Social Entrepreneurship", 3],
  ["SCM 441", "Introduction to Lean Six Sigma", 3],
  ["SCM 480", "Project Management", 3],
]);

const management_2_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "choose",
  credits: 9,
  note: "Choose three courses.",
}, [
  ["ENG 101", "English Listening and Speaking Skills", 3],
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
  ["ENG 106", "Advanced English Skills", 3],
  ["ENG 201", "Introduction to English Literature", 3],
]);

const management_2_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
]);

const management_2_business_core = withCourses({
  id: "business-core",
  title: "Business core",
  rule: "all",
  credits: 45,
}, [
  ["ACN 201", "Principles of Accounting", 3],
  ["ACN 202", "Management Accounting", 3],
  ["BUS 201", "Introduction to Business", 3],
  ["BUS 202", "Business Mathematics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["FIN 201", "Introduction to Finance", 3],
  ["MKT 201", "Principles of Marketing", 3],
  ["MGT 201", "Principles of Management", 3],
  ["INB 301", "International Business", 3],
  ["HRM 301", "Introduction to Human Resource Management", 3],
  ["MGT 330", "Introduction to Product and Operation Management", 3],
  ["BUS 360", "Introduction to Business Law", 3],
  ["MIS 442", "Management Information System", 3],
  ["BUS 485", "Business Research Methods", 3],
  ["MGT 490", "Strategic Management", 3],
]);

const management_2_concentration_required = withCourses({
  id: "concentration-required",
  title: "General Management compulsory courses",
  rule: "all",
  credits: 12,
}, [
  ["MGT 301", "Organizational Behavior", 3],
  ["SCM 340", "Management Science", 3],
  ["MGT 401", "Corporate Social Responsibility", 3],
  ["MGT 405", "Entrepreneurship & Small Business Management", 3],
]);

const management_2_concentration_choice = withCourses({
  id: "concentration-choice",
  title: "General Management electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["MGT 370", "Social Entrepreneurship", 3],
  ["MGT 381", "International Business", 3],
  ["MGT 390", "Bank Management", 3],
  ["MGT 440", "Risk and Insurance Management", 3],
  ["SCM 450", "Total Quality Management", 3],
  ["MGT 480", "International Financial Management", 3],
  ["SCM 400", "Introduction to Supply Chain Management", 3],
]);

const mis_1_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "all",
  credits: 9,
}, [
  ["ENG 101", "English Listening and Speaking Skills", 3],
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
]);

const mis_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 101", "Intermediate University Mathematics II", 3],
  ["MAT 211", "Probability & Statistics", 3],
]);

const mis_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 100", "Basics of Climate Change", 3],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
]);

const mis_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses, including ECN 201.",
  options: {"requiredFrom": ["ECN 201"], "requiredFromCredits": 3},
}, [
  ["ECN 200", "Introduction to Economics", 3],
  ["ECN 201", "Principles of Microeconomics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const mis_1_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["PHL 206", "Philosophy of Religion", 3],
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
  ["KRN 101", "Elementary Korean", 3],
]);

const mis_1_business_core = withCourses({
  id: "business-core",
  title: "Business core",
  rule: "all",
  credits: 45,
}, [
  ["BUS 201", "Introduction to Business", 3],
  ["ACN 201", "Principles of Accounting", 3],
  ["BUS 202", "Business Mathematics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["FIN 201", "Introduction to Finance", 3],
  ["MKT 201", "Principles of Marketing", 3],
  ["MGT 201", "Principles of Management", 3],
  ["INB 301", "International Business", 3],
  ["MGT 330", "Introduction to Product and Operation Management", 3],
  ["BUS 360", "Introduction to Business Law", 3],
  ["MIS 442", "Management Information System", 3],
  ["BUS 485", "Business Research Methods", 3],
  ["MGT 490", "Strategic Management", 3],
  ["MIS 102", "Advanced Computer Skills", 3],
  ["MIS 341", "Computers in Business", 3],
]);

const mis_1_concentration_required = withCourses({
  id: "concentration-required",
  title: "Management Information Systems compulsory courses",
  rule: "all",
  credits: 18,
  note: "The listed courses total 18 credits. The catalog requires 21 credits.",
}, [
  ["MIS 306", "Introduction to Programming for Business", 3],
  ["MIS 401", "Database Management", 3],
  ["MIS 405", "MIS and System Analysis", 3],
  ["MIS 430", "Data Communication and Networking", 3],
  ["MIS 465", "E-commerce & Web App.", 3],
  ["MIS 490", "Business Data Analytics", 3],
]);

const mis_1_concentration_choice = withCourses({
  id: "concentration-choice",
  title: "Management Information Systems electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["MIS 305", "Object-Oriented Programming", 3],
  ["MIS 455", "Web Applications and Internet", 3],
  ["MIS 470", "Decision Support Systems", 3],
  ["MIS 480", "Knowledge Management Systems", 3],
  ["MIS 441", "Accounting Information Systems", 3],
]);

const mis_2_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
  ["ENV 100", "Basics of Climate Change", 3],
]);

const mis_2_business_core = withCourses({
  id: "business-core",
  title: "Business core",
  rule: "choose",
  credits: 42,
  confidence: "pattern",
  note: "IUB’s structure asks for 42 core credits, but its core table lists 15 courses (45 credits). CreditMap counts 42; ask the program office which course is optional.",
}, [
  ["BUS 201", "Introduction to Business", 3],
  ["ACN 201", "Principles of Accounting", 3],
  ["BUS 202", "Business Mathematics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["FIN 201", "Introduction to Finance", 3],
  ["MKT 201", "Principles of Marketing", 3],
  ["MGT 201", "Principles of Management", 3],
  ["INB 301", "International Business", 3],
  ["MGT 330", "Introduction to Product and Operation Management", 3],
  ["BUS 360", "Introduction to Business Law", 3],
  ["MIS 442", "Management Information System", 3],
  ["BUS 485", "Business Research Methods", 3],
  ["MGT 490", "Strategic Management", 3],
  ["MIS 102", "Advanced Computer Skills", 3],
  ["MIS 341", "Computers in Business", 3],
]);

const mis_2_concentration_required = withCourses({
  id: "concentration-required",
  title: "Management Information Systems compulsory courses",
  rule: "all",
  credits: 18,
}, [
  ["MIS 401", "Database Management", 3],
  ["MIS 405", "MIS and System Analysis", 3],
  ["MIS 430", "Data Communication and Networking", 3],
  ["MIS 441", "Accounting Information Systems", 3],
  ["MIS 306", "Introduction to Programming for Business", 3],
  ["MIS 490", "Business Data Analytics", 3],
]);

const mis_2_concentration_choice = withCourses({
  id: "concentration-choice",
  title: "Management Information Systems electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["MIS 305", "Object-Oriented Programming", 3],
  ["MIS 455", "Web Applications and Internet", 3],
  ["MIS 465", "E-commerce & Web App.", 3],
  ["MIS 470", "Decision Support Systems", 3],
  ["MIS 480", "Knowledge Management Systems", 3],
]);

const mis_3_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "all",
  credits: 9,
}, [
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
  ["ENG 101", "English Listening and Speaking Skills", 3],
]);

const mis_3_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 211", "Probability & Statistics", 3],
  ["MAT 101", "Intermediate University Mathematics II", 3],
]);

const mis_3_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["ECN 201", "Principles of Microeconomics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const mis_3_concentration_required = withCourses({
  id: "concentration-required",
  title: "Management Information Systems compulsory courses",
  rule: "all",
  credits: 12,
}, [
  ["MIS 401", "Database Management", 3],
  ["MIS 405", "MIS and System Analysis", 3],
  ["MIS 430", "Data Communication and Networking", 3],
  ["MIS 441", "Accounting Information Systems", 3],
]);

const eee_1_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "choose",
  credits: 9,
  note: "Choose three courses.",
}, [
  ["ENG 101", "English Listening and Speaking Skills", 3],
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
  ["ENG 106", "Advanced English Skills", 3],
]);

const eee_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CSC 121", "Introduction to Computer Programming", 3],
  ["CSC 121L", "Introduction to Computer Programming Lab", 1],
]);

const eee_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 111", "Calculus and Analytical Geometry", 3],
  ["MAT 121", "Probability & Statistics for Science and Engineering", 3],
]);

const eee_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "all",
  credits: 7,
}, [
  ["PHY 111", "University Physics-I", 3],
  ["PHY 121", "Physics-II", 3],
  ["PHY 121L", "Physics Lab", 1],
]);

const eee_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["SOC 202", "Social Psychology", 3],
  ["CMN 201", "Introduction to Communication", 3],
]);

const eee_1_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "choose",
  credits: 6,
  note: "Choose two courses including BPH 101.",
  options: {"requiredFrom": ["BPH 101"], "requiredFromCredits": 3},
}, [
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
]);

const eee_1_core = withCourses({
  id: "core",
  title: "EEE core courses",
  rule: "choose",
  credits: 69,
  confidence: "pattern",
  note: "IUB publishes a 69-credit core, but its course rows total 70. CreditMap counts 69; check the difference with the department.",
}, [
  ["EEE 131", "Electrical Circuit - I", 3],
  ["EEE 132", "Introduction to Materials and Chemistry", 3],
  ["EEE 211", "Electrical Circuit-II", 3],
  ["EEE 211L", "Electrical Circuit Lab", 1],
  ["EEE 221", "Electronics - I", 3],
  ["EEE 223", "Mechanical Engineering Fundamentals", 3],
  ["EEE 231", "Signals and Systems", 3],
  ["EEE 232", "Digital Logic Design", 3],
  ["EEE 232L", "Digital Logic Design Lab", 1],
  ["EEE 233", "Energy Conversion - I", 3],
  ["EEE 233L", "Energy Conversion I Lab", 1],
  ["EEE 234", "Electronics-II", 3],
  ["EEE 234L", "Electronics Lab", 1],
  ["EEE 236", "Object Oriented Programming and Data Structure", 3],
  ["ETE 311", "Communication Engineering I", 3],
  ["ETE 311L", "Communication Engineering Lab", 1],
  ["EEE 313", "Electromagnetic Fields and Waves", 3],
  ["EEE 316L", "Engineering Drawing and Electrical Services Design Lab", 1],
  ["EEE 317L", "Operating System Lab", 1],
  ["EEE 325", "Microprocessor and Embedded Systems", 3],
  ["EEE 326L", "Sensors and IoT Lab", 1],
  ["ETE 331", "Computer Networks", 3],
  ["ETE 331L", "Computer Networks Lab", 1],
  ["EEE 332", "Power Electronics and Drives", 3],
  ["EEE 332L", "Power Electronics and Drives Lab", 1],
  ["EEE 333", "Power System I", 3],
  ["EEE 333L", "Power System I Lab", 1],
  ["EEE 335", "Control Systems", 3],
  ["EEE 335L", "Control Systems Lab", 1],
  ["EEE 415L", "Artificial Intelligence and Machine Learning Lab", 1],
  ["EEE 427", "Semiconductor Devices and Integrated Circuits", 3],
  ["EEE 422", "Ethics, Engineering Economics and Project Management", 3],
]);

const eee_1_capstone = withCourses({
  id: "capstone",
  title: "Capstone design project and internship",
  rule: "all",
  credits: 6,
}, [
  ["EEE 495", "Final Year Design Project", 5],
  ["EEE 496", "Industry Attachment", 1],
]);

const eee_1_major_mathematics = withCourses({
  id: "major-mathematics",
  title: "Major mathematics",
  rule: "all",
  credits: 9,
}, [
  ["MAT 131", "Mathematics-II", 3],
  ["MAT 213", "Mathematics-III", 3],
  ["MAT 221", "Mathematics-IV", 3],
]);

const eee_1_elective_area_1 = withCourses({
  id: "elective-area-1",
  title: "Power and Renewable Energy",
  rule: "observed",
  note: "IUB lists this elective area within the 15-credit requirement. Confirm how it applies to the selected minor or specialization.",
}, [
  ["EEE 439", "Power System - II", 3],
  ["EEE 432", "Power Plant Engineering", 3],
  ["EEE 434", "High Voltage Engineering", 3],
  ["EEE 436", "Switchgear and Protection", 3],
  ["EEE 437", "Smart Power Grid", 3],
  ["EEE 438", "Renewable Energy Technology", 3],
  ["EEE 448", "Energy Conversion II", 3],
]);

const eee_1_elective_area_2 = withCourses({
  id: "elective-area-2",
  title: "Telecommunications and Cyber Security",
  rule: "observed",
  note: "IUB lists this elective area within the 15-credit requirement. Confirm how it applies to the selected minor or specialization.",
}, [
  ["EEE 441", "Communication Engineering II", 3],
  ["EEE 442", "Optical Fiber Communications", 3],
  ["EEE 443", "RF and Microwave Engineering", 3],
  ["EEE 444", "Wireless Communications", 3],
  ["EEE 449", "Telecommunication Networks and Switching Systems", 3],
  ["EEE 446", "Antenna and Wave Propagation", 3],
  ["EEE 447", "Satellite Communications", 3],
  ["EEE 456", "Cyber Security and Privacy", 3],
  ["EEE 457", "Internet of Things Technology", 3],
]);

const eee_1_elective_area_3 = withCourses({
  id: "elective-area-3",
  title: "AI and Robotics",
  rule: "observed",
  note: "IUB lists this elective area within the 15-credit requirement. Confirm how it applies to the selected minor or specialization.",
}, [
  ["EEE 451", "Robotics and Mechatronics", 3],
  ["EEE 452", "Computer Vision", 3],
  ["EEE 453", "Data Science and Big Data Analytics", 3],
  ["EEE 454", "Machine Learning and Deep Learning", 3],
  ["EEE 455", "Block Chain and Cryptocurrency", 3],
]);

const eee_1_elective_area_4 = withCourses({
  id: "elective-area-4",
  title: "Microelectronics and Nanotechnology",
  rule: "observed",
  note: "IUB lists this elective area within the 15-credit requirement. Confirm how it applies to the selected minor or specialization.",
}, [
  ["EEE 458", "Digital Signal Processing", 3],
  ["EEE 460", "Sensor and Instrumentation", 3],
  ["EEE 461", "Biomedical Instrumentation", 3],
  ["EEE 462", "Electrical Properties of Materials", 3],
  ["EEE 464", "Nanotechnology", 3],
  ["EEE 465", "Biomedical Signal Processing", 3],
  ["EEE 479", "VLSI Technology and Design", 3],
  ["EEE 480", "Optoelectronics and Photonics", 3],
]);

const eee_1_elective_area_5 = withCourses({
  id: "elective-area-5",
  title: "Computer and Software Engineering",
  rule: "observed",
  note: "IUB lists this elective area within the 15-credit requirement. Confirm how it applies to the selected minor or specialization.",
}, [
  ["EEE 472", "Data Structure and Algorithm", 3],
  ["EEE 481", "Software Engineering Concepts", 3],
  ["EEE 474", "Software Project Management", 3],
  ["EEE 482", "Software Testing and Reliability", 3],
  ["EEE 476", "Digital Image Processing", 3],
  ["EEE 477", "Numerical Methods", 3],
  ["EEE 478", "Information System Analysis and Design", 3],
]);

const physics_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CSC 101", "Introduction to Computer Programming", 3],
  ["CSC 101L", "Introduction to Computer Programming Lab", 1],
]);

const physics_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 104", "Calculus and Analytical Geometry", 3],
  ["MAT 212", "Probability & Statistics for Science and Engineering", 3],
]);

const physics_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "all",
  credits: 8,
}, [
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
]);

const physics_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["SOC 202", "Social Psychology", 3],
]);

const physics_1_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6 humanities credits: one Bangladesh-related course (BDS 109, BLA 101, BPH 101 or NCH 101) and one other.",
  options: {"requiredFrom":["BDS 109","BPH 101","NCH 101"],"requiredFromCredits":3},
}, [
  ["AAT 101", "Art and Aesthetics", 3],
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["BUS 201", "Introduction to Business", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["FRN 101", "Elementary French I", 3],
  ["GSG 101", "Introduction to Global Studies", 3],
  ["HST 103", "History & Civilization", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
]);

const physics_1_physics_core = withCourses({
  id: "physics-core",
  title: "Physics core courses",
  rule: "all",
  credits: 48,
  note: "The published rows total 48 credits. The catalog heading specifies 64.",
}, [
  ["PHY 103", "Waves; Oscillations and Optics", 3],
  ["PHY 103L", "Waves; Oscillations and Optics Lab-III", 1],
  ["PHY 104", "Heat and Thermodynamics", 3],
  ["PHY 104L", "Heat and Thermodynamics Lab-IV", 1],
  ["PHY 201", "Perspectives of Modern Physics", 3],
  ["PHY 202", "Atomic, Molecular and Laser Physics", 3],
  ["PHY 203", "Solid State Physics - I", 3],
  ["PHY 207", "Basic Electronics", 3],
  ["PHY 207L", "Basic Electronics Lab-V", 1],
  ["PHY 220", "Calculus with Analytic Geometry II", 3],
  ["PHY 221", "Multivariable Calculus", 3],
  ["PHY 222", "Linear Algebra", 3],
  ["PHY 223", "Ordinary and Partial Differential Equations", 3],
  ["PHY 224", "Complex Analysis", 3],
  ["PHY 301", "Classical Mechanics – I", 3],
  ["PHY 302", "Classical Electrodynamics", 3],
  ["PHY 303", "Radiation and Statistical Mechanics", 3],
  ["PHY 304", "Quantum Mechanics –I", 3],
]);

const llb_1_foundation_identified = withCourses({
  id: "foundation-identified",
  title: "Identified compulsory foundation courses",
  rule: "all",
  credits: 19,
  note: "IUB’s named compulsory rows cover 19 of the 37 published foundation credits.",
}, [
  ["ELL 101", "Legal Terminology and Phrases", 3],
  ["LEL 102", "Law in Everyday Life", 3],
  ["ITC 103", "Introduction to Criminology", 3],
  ["TCL 104", "Tax Calculation", 3],
  ["CFS 105", "Criminalistics & Forensic Science", 3],
  ["CCS 106", "Cyber Space, Cyber Crime, & Cyber Security", 4],
]);

const llb_1_theory_identified = withCourses({
  id: "theory-identified",
  title: "Theoretical law courses",
  rule: "all",
  credits: 78,
  note: "IUB’s published rows total 78 of the 81 theoretical law credits.",
}, [
  ["LAW 210", "Legal System of Bangladesh", 3],
  ["LAW 211", "Law of Contract", 3],
  ["LAW 212", "Jurisprudence and Legal Theory", 3],
  ["LAW 213", "Constitutional Law - I", 3],
  ["LAW 214", "Constitutional Law - II", 3],
  ["LAW 215", "Muslim Law", 3],
  ["LAW 216", "Law of Torts", 3],
  ["LAW 217", "Hindu Law", 3],
  ["LAW 218", "Law of Equity and Trust", 3],
  ["LAW 219", "Law of Transfer of Property", 3],
  ["LAW 310", "Criminal Law - I", 3],
  ["LAW 311", "Criminal Law - II", 3],
  ["LAW 312", "Labour Law", 3],
  ["LAW 313", "Company Law", 3],
  ["LAW 314", "Law of Registration and Public Demands Recovery", 3],
  ["LAW 315", "Land Law", 3],
  ["LAW 316", "Commercial Law – I", 3],
  ["LAW 317", "Law of Criminal Procedure - I", 3],
  ["LAW 318", "Law of Criminal Procedure - II", 3],
  ["LAW 319", "Law of Civil Procedure - I", 3],
  ["LAW 320", "Environmental Law of Bangladesh", 3],
  ["LAW 412", "Commercial Law – II", 3],
  ["LAW 413", "Law of Evidence -I", 3],
  ["LAW 414", "Law of Civil Procedure - II", 3],
  ["LAW 416", "Law of Specific Relief and Limitations", 3],
  ["LAW 417", "International Law", 3],
]);

const llb_1_drafting = withCourses({
  id: "drafting",
  title: "Legal drafting",
  rule: "all",
  credits: 6,
}, [
  ["LAW 418", "Legal Drafting and Conveyancing - I", 3],
  ["LAW 419", "Legal Drafting and Conveyancing - II", 3],
]);

const llb_1_advocacy = withCourses({
  id: "advocacy",
  title: "Advocacy skills",
  rule: "all",
  credits: 6,
}, [
  ["LAW 420", "Advocacy Skills (Criminal)", 3],
  ["LAW 421", "Advocacy Skills (Civil)", 3],
]);

const llb_1_research = withCourses({
  id: "research",
  title: "Legal research",
  rule: "all",
  credits: 3,
}, [
  ["LAW 422", "Legal Research and Monograph Writing", 3],
]);

const finance_1_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "choose",
  credits: 9,
  confidence: "pattern",
  note: "ENG 101 and ENG 105, plus ENG 102 (reading) or ENG 104 (writing). IUB moved later intakes from ENG 102 to ENG 104; check which applies to yours.",
  options: {"requiredFrom": ["ENG 101", "ENG 105"], "requiredFromCredits": 6},
}, [
  ["ENG 101", "English Listening and Speaking Skills", 3],
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 104", "English Writing Skills", 3],
  ["ENG 105", "Business English", 3],
]);

const finance_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CIS 101", "Fundamentals of Computer System", 3],
  ["CIS 101L", "Labwork for CIS101", 1],
]);

const finance_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 211", "Probability & Statistics", 3],
  ["MAT 101", "Intermediate University Mathematics II", 3],
]);

const finance_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 101", "Environmental Biology", 3],
  ["BIO 101L", "Environmental Biology Lab", 1],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
  ["BTC 515", "Advanced Biochemistry", 3],
]);

const finance_1_social_required = withCourses({
  id: "social-required",
  title: "Required social science",
  rule: "all",
  credits: 3,
}, [
  ["ECN 201", "Principles of Microeconomics", 3],
]);

const finance_1_social = withCourses({
  id: "social",
  title: "Social sciences elective",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["HEA 101", "Health and Society", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const finance_1_humanities_bangladesh = withCourses({
  id: "humanities-bangladesh",
  title: "Bangladesh-related humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
]);

const finance_1_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["MUS 102", "Nazrul and Abbasuddin's Contribution", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
  ["JPN 101", "Elementary Japanese", 3],
  ["JPN 112", "Japanese Cinema: Naiton and Globalization", 3],
  ["KRN 101", "Elementary Korean", 3],
  ["KRN 112", "Korean Cinema and Society", 3],
]);

const finance_1_lfe = withCourses({
  id: "lfe",
  title: "Live-in-field experience",
  rule: "all",
  credits: 3,
}, [
  ["LFE 201", "Live-in-Field Experience (Inter-Term Course)", 3],
]);

const finance_1_business_core = withCourses({
  id: "business-core",
  title: "Business core",
  rule: "all",
  credits: 45,
}, [
  ["BUS 201", "Introduction to Business", 3],
  ["BUS 202", "Business Mathematics", 3],
  ["ACN 201", "Principles of Accounting", 3],
  ["FIN 201", "Introduction to Finance", 3],
  ["ACN 202", "Management Accounting", 3],
  ["MGT 201", "Principles of Management", 3],
  ["MKT 201", "Principles of Marketing", 3],
  ["INB 301", "International Business", 3],
  ["HRM 301", "Introduction to Human Resource Management", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["BUS 360", "Introduction to Business Law", 3],
  ["MIS 442", "Management Information System", 3],
  ["MGT 330", "Introduction to Product and Operation Management", 3],
  ["MGT 490", "Strategic Management", 3],
  ["BUS 485", "Business Research Methods", 3],
]);

const finance_1_concentration_required = withCourses({
  id: "concentration-required",
  title: "Finance compulsory courses",
  rule: "all",
  credits: 21,
}, [
  ["FIN 303", "Corporate Finance", 3],
  ["FIN 304", "Data Analytics", 3],
  ["FIN 401", "Banking and Finance", 3],
  ["FIN 405", "Management of Financial Institution", 3],
  ["FIN 450", "Climate Finance", 3],
  ["FIN 460", "Investment Management", 3],
  ["FIN 480", "International Financial Management", 3],
]);

const finance_1_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "Finance electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["FIN 305", "Financial Reporting Environment", 3],
  ["FIN 310", "Working Capital Management", 3],
  ["FIN 330", "Venture Capital", 3],
  ["FIN 340", "Real Estate Finance", 3],
  ["FIN 402", "Islamic banking and Finance", 3],
  ["FIN 440", "Risk and Insurance Management", 3],
  ["FIN 461", "Financial Derivatives", 3],
  ["FIN 465", "Behavioral Finance", 3],
  ["FIN 470", "International Finance", 3],
]);

const finance_1_capstone = withCourses({
  id: "capstone",
  title: "Internship",
  rule: "all",
  credits: 3,
}, [
  ["BBA 499A", "Internship", 3],
]);

const finance_2_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "all",
  credits: 6,
}, [
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
]);

const finance_2_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
]);

const finance_2_social = withCourses({
  id: "social",
  title: "Social sciences elective",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const finance_2_concentration_required = withCourses({
  id: "concentration-required",
  title: "Finance compulsory courses",
  rule: "all",
  credits: 18,
}, [
  ["FIN 303", "Corporate Finance", 3],
  ["FIN 304", "Data Analytics", 3],
  ["FIN 401", "Banking and Finance", 3],
  ["FIN 405", "Management of Financial Institution", 3],
  ["FIN 460", "Investment Management", 3],
  ["FIN 480", "International Financial Management", 3],
]);

const finance_2_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "Finance electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["FIN 305", "Financial Reporting Environment", 3],
  ["FIN 310", "Working Capital Management", 3],
  ["FIN 330", "Venture Capital", 3],
  ["FIN 402", "Islamic banking and Finance", 3],
  ["FIN 440", "Risk and Insurance Management", 3],
  ["FIN 461", "Financial Derivatives", 3],
  ["FIN 465", "Behavioral Finance", 3],
  ["FIN 470", "International Finance", 3],
]);

const finance_3_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "all",
  credits: 9,
}, [
  ["ENG 101", "English Listening and Speaking Skills", 3],
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
]);

const finance_3_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6 credits from these courses.",
}, [
  ["MAT 101", "Mathematics - I", 3],
  ["MAT 211", "Probability & Statistics", 3],
  ["MAT 100A", "Basic Algebra", 3],
]);

const finance_3_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
  ["BIO 101", "Environmental Biology", 3],
  ["ENV 100", "Basic Introduction to Climate Change", 3],
  ["PHY 100", "Physics for the Next Generation", 3],
]);

const finance_3_humanities_bangladesh = withCourses({
  id: "humanities-bangladesh",
  title: "Bangladesh-related humanities",
  rule: "choose",
  credits: 3,
  confidence: "pattern",
  note: "IUB asks for 3 credits: any one of these courses.",
}, [
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
  ["JPN 101", "Elementary Japanese", 3],
  ["KRN 112", "Korean Cinema and Society", 3],
]);

const finance_3_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
  ["MUS 102", "Nazrul and Abbasuddin's Contribution", 3],
]);

const finance_3_concentration_required = withCourses({
  id: "concentration-required",
  title: "Finance compulsory courses",
  rule: "all",
  credits: 12,
}, [
  ["FIN 301", "Business Finance I", 3],
  ["FIN 302", "Business Finance II", 3],
  ["FIN 401", "Banking and Finance", 3],
  ["FIN 460", "Investment Management", 3],
]);

const finance_3_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "Finance electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["FIN 305", "Financial Reporting Environment", 3],
  ["FIN 405", "Management of Financial Institution", 3],
  ["FIN 440", "Risk and Insurance Management", 3],
  ["FIN 461", "Financial Derivatives", 3],
  ["FIN 470", "International Finance", 3],
  ["FIN 480", "International Financial Management", 3],
]);

const international_business_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 101", "Intermediate University Mathematics II", 3],
  ["MAT 211", "Probability & Statistics", 3],
]);

const international_business_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–7 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102T", "Biology & Society Tutorial", 1],
  ["BIO 105", "General Chemistry", 3],
  ["BIO 105L", "General Chemistry Lab", 1],
  ["CHE 102", "Chemistry and Society", 3],
  ["CHE 102T", "Chemistry and Society Tutorial", 1],
  ["ENV 100", "Basics of Climate Change", 3],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PSY 201", "Principles of Psychology", 3],
]);

const international_business_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses including ECN 201.",
  options: {"requiredFrom": ["ECN 201"], "requiredFromCredits": 3},
}, [
  ["ECN 200", "Introduction to Economics", 3],
  ["ECN 201", "Principles of Microeconomics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const international_business_1_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["PHL 206", "Philosophy of Religion", 3],
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
  ["KRN 101", "Elementary Korean", 3],
]);

const international_business_1_business_core = withCourses({
  id: "business-core",
  title: "Business core",
  rule: "all",
  credits: 45,
}, [
  ["BUS 201", "Introduction to Business", 3],
  ["ACN 201", "Principles of Accounting", 3],
  ["ACN 202", "Management Accounting", 3],
  ["BUS 202", "Business Mathematics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["FIN 201", "Introduction to Finance", 3],
  ["MKT 201", "Principles of Marketing", 3],
  ["MGT 201", "Principles of Management", 3],
  ["INB 301", "International Business", 3],
  ["HRM 301", "Introduction to Human Resource Management", 3],
  ["MGT 330", "Introduction to Product and Operation Management", 3],
  ["BUS 360", "Introduction to Business Law", 3],
  ["MIS 442", "Management Information System", 3],
  ["BUS 485", "Business Research Methods", 3],
  ["MGT 490", "Strategic Management", 3],
]);

const international_business_1_concentration_required = withCourses({
  id: "concentration-required",
  title: "International Business compulsory courses",
  rule: "all",
  credits: 21,
}, [
  ["INB 302", "International Trade and Investment Theory", 3],
  ["INB 303", "International Management", 3],
  ["INB 304", "Bangladesh in International Business", 3],
  ["INB 403", "Negotiation and Diplomacy", 3],
  ["INB 405", "Managing and Integrating E-Business", 3],
  ["INB 407", "WTO and Multilateral Trade Arrangement", 3],
  ["INB 408", "International Supply Chain Management", 3],
]);

const international_business_1_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "International Business electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["INB 401", "International Marketing", 3],
  ["INB 404", "International Human Resource Management", 3],
  ["INB 406", "International Law", 3],
  ["INB 480", "International Financial Management", 3],
]);

const international_business_2_concentration_required = withCourses({
  id: "concentration-required",
  title: "International Business compulsory courses",
  rule: "all",
  credits: 18,
}, [
  ["INB 302", "International Trade and Investment Theory", 3],
  ["INB 303", "International Management", 3],
  ["INB 304", "Bangladesh in International Business", 3],
  ["INB 403", "Negotiation and Diplomacy", 3],
  ["INB 405", "Managing and Integrating E-Business", 3],
  ["INB 408", "International Supply Chain Management", 3],
]);

const international_business_2_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "International Business electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["INB 401", "International Marketing", 3],
  ["INB 404", "International Human Resource Management", 3],
  ["INB 406", "International Law", 3],
  ["INB 407", "WTO and Multilateral Trade Arrangement", 3],
  ["INB 480", "International Financial Management", 3],
]);

const international_business_3_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
  ["KRN 101", "Elementary Korean", 3],
]);

const international_business_3_concentration_required = withCourses({
  id: "concentration-required",
  title: "International Business compulsory courses",
  rule: "all",
  credits: 12,
}, [
  ["INB 302", "International Trade and Investment Theory", 3],
  ["INB 303", "International Management", 3],
  ["INB 304", "Bangladesh in International Business", 3],
  ["INB 403", "Negotiation and Diplomacy", 3],
]);

const international_business_3_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "International Business electives",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["INB 401", "International Marketing", 3],
  ["INB 404", "International Human Resource Management", 3],
  ["INB 405", "Managing and Integrating E-Business", 3],
  ["INB 406", "International Law", 3],
  ["INB 407", "WTO and Multilateral Trade Arrangement", 3],
  ["INB 480", "International Financial Management", 3],
]);

const mathematics_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CSC 101", "Introduction to Computer Programming", 3],
  ["CSC 101L", "Introduction to Computer Programming Lab", 1],
]);

const mathematics_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 104", "Calculus and Analytical Geometry", 3],
  ["MAT 212", "Probability & Statistics for Science and Engineering", 3],
]);

const mathematics_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6–8 natural-science credits (more when a course comes with a lab). CreditMap counts 6; check the course and lab combination with the program office.",
}, [
  ["BIO 100", "Discoveries in Biology", 3],
  ["BIO 101", "Environmental Biology", 3],
  ["BIO 102", "Biology & Society", 3],
  ["BIO 102L", "Biology & Society Lab", 1],
  ["CHE 101", "Concepts in Chemistry", 3],
  ["CHE 101L", "Concepts in Chemistry Lab", 1],
  ["ENV 100", "Basics of Climate Change", 3],
  ["ENV 101", "Introduction to Environmental science", 3],
  ["ENV 102", "World Geography", 3],
  ["ENV 102T", "World Geography Tutorial", 1],
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
  ["PSY 201", "Principles of Psychology", 3],
]);

const mathematics_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["SOC 202", "Social Psychology", 3],
]);

const mathematics_1_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6 humanities credits: one Bangladesh-related course (BDS 109, BLA 101, BPH 101 or NCH 101) and one other.",
  options: {"requiredFrom":["BDS 109","BPH 101","NCH 101"],"requiredFromCredits":3},
}, [
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["GSG 101", "Introduction to Global Studies", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
]);

const mathematics_1_mathematics_core = withCourses({
  id: "mathematics-core",
  title: "Mathematics core courses",
  rule: "observed",
  note: "The published table sums to 50 credits. Its heading specifies 30.",
}, [
  ["MAT 120", "Discrete Mathematics", 3],
  ["MAT 216", "Abstract Algebra I", 3],
  ["MAT 220", "Real Analysis I", 3],
  ["MAT 321", "Abstract Algebra", 3],
  ["MAT 320", "Real Analysis II", 3],
  ["MAT 299L", "Computer Assisted Mathematical Problem Solving I", 1],
  ["MAT 230", "Ordinary Differential Equations with applications-I", 3],
  ["MAT 225", "Calculus with Analytic Geometry-II", 3],
  ["MAT 222", "Linear Algebra-I", 3],
  ["MAT 325", "Multivariable and Vector Calculus", 3],
  ["MAT 330", "Ordinary Differential Equations with applications -II", 3],
  ["MAT 340", "Partial Differential Equations", 3],
  ["MAT 345", "Complex Analysis", 3],
  ["MAT 350", "Computational Methods-I", 3],
  ["MAT 399L", "Computer Assisted Mathematical Problem Solving II", 1],
  ["MAT 499", "Senior Project", 6],
]);

const mathematics_1_mathematics_electives = withCourses({
  id: "mathematics-electives",
  title: "Mathematics electives",
  rule: "observed",
  note: "IUB lists these courses without an elective target in this catalog.",
}, [
  ["MAT 421", "Linear Algebra II", 3],
  ["MAT 422", "Analytic Number Theory", 3],
  ["MAT 423", "Algebraic Number Theory", 3],
  ["MAT 424", "Rings and Modules", 3],
  ["MAT 425", "Topology", 3],
  ["MAT 426", "Functional Analysis", 3],
  ["MAT 428", "Mathematical Logic", 3],
  ["MAT 431", "Tensor Analysis", 3],
  ["MAT 432", "Differential Geometry", 3],
  ["MAT 434", "Graph Theory", 3],
  ["MAT 435", "Probability Theory", 3],
  ["MAT 436", "Mathematical Statistics", 3],
  ["MAT 437", "Stochastic Process", 3],
  ["MAT 438", "Econometrics", 3],
  ["MAT 439", "Mathematical Cryptography", 3],
  ["MAT 450", "Computational Methods II", 3],
  ["MAT 451", "Mathematical Modeling", 3],
  ["MAT 453", "Special Functions and Transforms", 3],
  ["MAT 456", "Discrete Dynamical Systems", 3],
  ["MAT 459", "Astronomy", 3],
  ["MAT 460", "Astrophysics", 3],
  ["MAT 461", "Classical Mechanics", 3],
  ["MAT 462", "Quantum Mechanics", 3],
  ["MAT 463", "Theory of Relativity", 3],
  ["MAT 464", "Statistical Mechanics", 3],
  ["MAT 470", "Fluid Dynamics", 3],
  ["MAT 472", "Mathematical Biology", 3],
  ["MAT 473", "Optimization", 3],
  ["MAT 475", "Financial Mathematics", 3],
  ["MAT 476", "Actuarial Mathematics", 3],
  ["MAT 489", "Special Topics", 3],
]);

const pharmacy_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "observed",
  note: "The catalog calls for 3 credits and gives no credit value for the listed tutorial.",
}, [
  ["MAT 101T", "Intermediate University Mathematics II Tutorial", 0],
]);

const pharmacy_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["HEA 101", "Health and Society", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const pharmacy_1_humanities_bangladesh = withCourses({
  id: "humanities-bangladesh",
  title: "Bangladesh-related humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
]);

const pharmacy_1_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "choose",
  credits: 3,
  note: "Choose one course.",
}, [
  ["HST 103", "History & Civilization", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
]);

const pharmacy_1_pharmacy_core = withCourses({
  id: "pharmacy-core",
  title: "Pharmacy core courses",
  rule: "all",
  credits: 134,
}, [
  ["PHA 101", "Introduction to Pharmacy", 3],
  ["PHA 102", "Pharmacognosy and Nutraceuticals", 3],
  ["PHA 102L", "Pharmacognosy and Nutraceuticals Lab", 1],
  ["PHA 103", "Human Anatomy & Physiology-I", 3],
  ["PHA 104", "Inorganic Pharmacy-I", 3],
  ["PHA 105", "Organic Pharmacy-I", 3],
  ["PHA 105L", "Organic Pharmacy-I Lab", 1],
  ["PHA 106", "Pharmaceutical Statistics", 3],
  ["PHA 100", "Viva voce", 1],
  ["PHA 201", "Inorganic Pharmacy-II", 3],
  ["PHA 201L", "Inorganic Pharmacy-II Lab", 1],
  ["PHA 202", "Organic Pharmacy-II", 3],
  ["PHA 202L", "Organic Pharmacy-II Lab", 1],
  ["PHA 203", "Human Anatomy & Physiology-II", 3],
  ["PHA 203L", "Human Anatomy & Physiology-II lab", 1],
  ["PHA 204", "Pharmaceutical Microbiology-I", 3],
  ["PHA 205", "Physical Pharmacy", 3],
  ["PHA 205L", "Physical Pharmacy- Lab", 1],
  ["PHA 206", "Human Anatomy & Physiology-III", 3],
  ["PHA 207", "Pharmacology-I", 3],
  ["PHA 208", "Pharmaceutical Microbiology-II", 3],
  ["PHA 208L", "Pharmaceutical Microbiology-II Lab", 1],
  ["PHA 209", "Pharmaceutical Dosage Form-I", 3],
  ["PHA 200", "Viva voce", 1],
  ["PHA 301", "Pharmaceutical Engineering-I", 3],
  ["PHA 302L", "Pharmaceutical Dosage Form–II Lab", 1],
  ["PHA 302", "Pharmaceutical Dosage Form-II", 3],
  ["PHA 303", "GMP & Pharmaceutical Industrial Practice", 3],
  ["PHA 304", "Pharmacy Practice-I", 3],
  ["PHA 305L", "Pharmaceutical Analysis-I Lab", 1],
  ["PHA 305", "Pharmaceutical Analysis-I", 3],
  ["PHA 306", "Pharmacology-II", 3],
  ["PHA 306L", "Pharmacology-II Lab", 1],
  ["PHA 307", "Pharmaceutical Dosage Form-III", 3],
  ["PHA 307L", "Pharmaceutical Dosage Form-III Lab", 1],
  ["PHA 308", "Pharmacology-III", 3],
  ["PHA 309", "Medicinal Chemistry-I", 3],
  ["PHA 310", "Pharmaceutical Analysis-II", 3],
  ["PHA 310L", "Pharmaceutical Analysis-II Lab", 1],
  ["PHA 311", "Pharmaceutical Engineering-II", 3],
  ["PHA 312", "Biochemistry & Molecular Biology", 3],
  ["PHA 312L", "Biochemistry & Molecular Biology Lab", 1],
  ["PHA 300", "Viva voce", 1],
  ["PHA 401", "Biopharmaceutics & Clinical Pharmacokinetic-I", 3],
  ["PHA 402", "Pharmaceutical Marketing & Management", 3],
  ["PHA 403", "Pharmacology-IV", 3],
  ["PHA 404", "Advanced Pharmaceutical Analysis", 3],
  ["PHA 405", "Medicinal Chemistry-II", 3],
  ["PHA 405L", "Medicinal Chemistry-II Lab", 1],
  ["PHA 406", "Cosmetology", 3],
  ["PHA 406L", "Cosmetology Lab", 1],
  ["PHA 408", "Basic Pathology & Toxicology", 3],
  ["PHA 409", "Biopharmaceutics & Clinical Pharmacokinetic-II", 3],
  ["PHA 409L", "Biopharmaceutics & Clinical Pharmacokinetic-II Lab", 1],
  ["PHA 410", "Pharmaceutical Regulatory Affairs", 3],
  ["PHA 411", "Pharmacy Practice-II", 3],
  ["PHA 412", "Pharmaceutical Biotechnology", 3],
  ["PHA 400", "Viva voce", 1],
]);

const pharmacy_1_project = withCourses({
  id: "project",
  title: "Project and in-plant training",
  rule: "all",
  credits: 5,
}, [
  ["PHA 407", "Pharmaceutical Industrial Training", 1],
  ["PHA 413", "Project and Dissertation", 4],
]);

const cen_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CSC 121", "Introduction to Computer Programming", 3],
  ["CSC 121L", "Introduction to Computer Programming Lab", 1],
]);

const cen_1_natural_sciences = withCourses({
  id: "natural-sciences",
  title: "Natural sciences",
  rule: "all",
  credits: 8,
}, [
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
]);

const cen_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["HEA 101", "Health and Society", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["CMN 201", "Introduction to Communication", 3],
]);

const cen_1_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "choose",
  credits: 6,
  confidence: "pattern",
  note: "IUB asks for 6 humanities credits: one Bangladesh-related course (BDS 109, BLA 101, BPH 101 or NCH 101) and one other.",
  options: {"requiredFrom":["BLA 101","BPH 101","NCH 101"],"requiredFromCredits":3},
}, [
  ["BPH 101", "Bangladesh Political History", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
]);

const cen_1_cen_core = withCourses({
  id: "cen-core",
  title: "Computer Engineering core courses",
  rule: "all",
  credits: 59,
}, [
  ["CEN 104", "Electrical Circuit Analysis", 3],
  ["CEN 104 L", "Electrical Circuit Analysis Lab", 1],
  ["CEN 201", "Discrete Mathematics", 3],
  ["CEN 203", "Data Structure", 3],
  ["CEN 203L", "Data Structure Lab", 1],
  ["CEN 204", "Digital Logic Design", 3],
  ["CEN 204L", "Digital Logic Design Lab", 1],
  ["CEN 210", "Electronic Devices & Circuits", 3],
  ["CEN 210L", "Electronic Devices & Circuits", 1],
  ["CEN 212", "Microprocessor, Interfacing and Assembly Language", 3],
  ["CEN 212L", "Labwork based on CEN212", 1],
  ["CEN 305", "Object Oriented Programming", 3],
  ["CEN 305L", "Labwork based on CEN305", 1],
  ["CEN 306", "Algorithms", 3],
  ["CEN 306L", "Labwork based on CEN306", 1],
  ["CEN 310", "Electronics II", 3],
  ["CEN 310L", "Labwork based on CEN310", 1],
  ["CEN 311", "Computer Organization & Architecture", 3],
  ["CEN 317", "Numerical Methods", 3],
  ["CEN 317L", "Labwork based on CEN317", 1],
  ["CEN 401", "Database Management", 3],
  ["CEN 401L", "Database Management Lab", 1],
  ["CEN 413", "Advanced Database Management Systems", 3],
  ["CEN 430", "Computer Networks", 3],
  ["CEN 430L", "Computer Networks Lab", 1],
  ["MAT 203", "Linear Algebra- vectors and matrices", 3],
  ["MAT 301", "Ordinary Diff Equations", 3],
]);

const cen_1_cen_electives = withCourses({
  id: "cen-electives",
  title: "Computer Engineering electives",
  rule: "choose",
  credits: 12,
  note: "Choose four courses.",
}, [
  ["CEN 330", "Data Communication", 3],
  ["CEN 403", "Network Management", 3],
  ["CEN 404", "Embedded Systems", 3],
  ["CEN 405", "MIS and System Analysis", 3],
  ["CEN 409", "Optical Fiber Communication", 3],
  ["CEN 414", "Digital System Design", 3],
  ["CEN 416", "Distributed Database Systems", 3],
  ["CEN 417", "Data Mining and Warehouse", 3],
  ["CEN 418", "E-commerce and Web Database", 3],
  ["CEN 419", "Advanced Database Management Systems", 3],
  ["CEN 420", "Image Processing and Pattern Recognition", 3],
  ["CEN 421", "Machine learning", 3],
  ["CEN 422", "Pattern Recognition", 3],
  ["CEN 423", "Theory of Fuzzy Systems", 3],
  ["CEN 424", "Neural Networks", 3],
  ["CEN 425", "Artificial Intelligence", 3],
  ["CEN 426", "Introduction to Robotics", 3],
  ["CEN 431", "Advanced Object Oriented Programming", 3],
  ["CEN 434", "Advance Programming in UNIX", 3],
  ["CEN 435", "Computer Graphics", 3],
  ["CEN 437", "Theory of Computation & Automata", 3],
  ["CEN 440", "Computer Simulation and modeling", 3],
  ["CEN 441", "Instrumentation & measurements", 3],
  ["CEN 443", "Digital Signal Processing", 3],
  ["CEN 444", "Digital Electronics and Pulse Techniques", 3],
  ["CEN 445", "Software Engineering", 3],
  ["CEN 447", "Computer Peripherals & Interfacing", 3],
  ["CEN 449", "Fault Tolerant System", 3],
  ["CEN 450", "Computer and Network Security", 3],
  ["CEN 452", "Software Marketing", 3],
  ["CEN 453", "Software Requirement Engineering", 3],
  ["CEN 454", "Software Engineering Process Management", 3],
  ["CEN 455", "Web Applications and Internet", 3],
  ["CEN 456", "Business Process Reengineering", 3],
  ["CEN 457", "Project Management", 3],
  ["CEN 458", "Software Quality and Testing", 3],
  ["CEN 459", "Software Architecture and Component-Based Design", 3],
  ["CEN 460", "Multimedia Systems", 3],
  ["CEN 461", "Advance topics for Application Development", 3],
  ["CEN 462", "Entrepreneurship Development", 3],
  ["CEN 463", "IT Forensic", 3],
  ["CEN 465", "E-Commerce and Web Database", 3],
  ["CEN 470", "Introduction to Parallel Programming", 3],
  ["CEN 475", "VLSI Design and Testing", 3],
  ["CEN 480", "Computer Vision", 3],
  ["CEN 485", "Telecommunication Engineering", 3],
  ["CEN 490", "Special Topics in Computer Engineering", 3],
]);

const cen_1_cen_capstone = withCourses({
  id: "cen-capstone",
  title: "Internship or senior project",
  rule: "choose",
  credits: 6,
  note: "Choose the 6-credit internship or senior project.",
}, [
  ["CEN 498", "Senior Project", 6],
  ["CEN 499", "Internship Program", 6],
]);

const hrmFoundation = withCourses({
  id: 'hrm-foundation',
  title: 'Named foundation courses',
  rule: 'observed',
  note: 'The proposed plan also calls for natural sciences, humanities, one social science elective, and live-in-field experience.',
}, [
  ['ENG 102', 'English Reading Skills', 3],
  ['CIS 101', 'Fundamentals of Computer System', 3],
  ['CIS 101L', 'Fundamentals of Computer System Lab', 1],
  ['MAT 101', 'Intermediate University Mathematics II', 3],
  ['ENG 105', 'Business English', 3],
  ['MAT 211', 'Probability and Statistics', 3],
  ['ECN 201', 'Principles of Microeconomics', 3],
]);

const hrmCore = withCourses({
  id: 'hrm-core',
  title: 'Business courses in the proposed plan',
  rule: 'observed',
}, [
  ['BUS 201', 'Introduction to Business', 3],
  ['ACN 201', 'Principles of Accounting', 3],
  ['BUS 202', 'Business Mathematics', 3],
  ['MGT 201', 'Principles of Management', 3],
  ['MKT 201', 'Principles of Marketing', 3],
  ['FIN 201', 'Introduction to Finance', 3],
  ['ECN 202', 'Principles of Macroeconomics', 3],
  ['ACN 202', 'Management Accounting I', 3],
  ['INB 301', 'International Business', 3],
  ['MGT 330', 'Operations & Production Management', 3],
  ['HRM 301', 'Human Resources Management', 3],
  ['BUS 360', 'Introduction to Business Law', 3],
  ['MIS 300', 'Introduction to Management Information Systems', 3],
  ['BUS 485', 'Business Research Methods', 3],
  ['MGT 490', 'Strategic Management', 3],
]);

const hrmConcentration = withCourses({
  id: 'hrm-concentration',
  title: 'HRM courses and internship in the proposed plan',
  rule: 'observed',
  note: 'IUB’s plan shows two major elective slots. The eligible electives need the department checklist.',
}, [
  ['HRM 360', 'Manpower Planning and Forecasting', 3],
  ['HRM 370', 'Labor Economics and Compensation Theory', 3],
  ['HRM 380', 'Industrial Law and Relations', 3],
  ['HRM 390', 'Strategic Human Resource Management', 3],
  ['HRM 410', 'Contemporary Human Resource Practices in Bangladesh', 3],
  ['HRM 460', 'International Human Resource Management', 3],
  ['BBA 499', 'Internship', 3],
]);

export const linkedCurricula = {
  hrm: [{
    scope: 'reference',
    publishedTotal: '124–125',
    note: 'The department publishes a proposed four-year plan without an effective admission term.',
    sources: [{ label: 'IUB Human Resource Management program structure', url: 'https://iub.ac.bd/academics/departments/hrm/programs/undergraduate-program' }],
    missing: [
      'The cohort-approved HRM degree audit, including the final business core and the eligible options for the two major electives.',
      'The approved foundation elective combinations, live-in-field transcript code, and the selected 15-credit minor checklist.',
    ],
    groups: [hrmFoundation, hrmCore, hrmConcentration],
  }],
  "finance": [
    {
      sources: [
        {"label": "IUB Finance catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-finance"},
      ],
      from: "2025-Autumn",
      publishedTotal: "130–131",
      missing: [
        "Confirmation of the intake’s 9-credit communication combination, including which English reading or writing option applies.",
        "The approved science course and lab combinations and the advisor’s checklist for the selected 15-credit minor.",
      ],
      groups: [
        finance_1_communication,
        finance_1_computing,
        finance_1_numeracy,
        finance_1_natural_sciences,
        finance_1_social_required,
        finance_1_social,
        finance_1_humanities_bangladesh,
        finance_1_humanities_other,
        finance_1_lfe,
        finance_1_business_core,
        finance_1_concentration_required,
        finance_1_concentration_electives,
        finance_1_capstone,
      ],
    },
    {
      sources: [
        {"label": "IUB Finance catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-finance"},
      ],
      from: "2023-Spring",
      to: "2025-Summer",
      publishedTotal: "124–125",
      missing: [
        "Confirmation of the 24-credit Finance concentration. The group targets sum to 24 and the concentration heading reads 18.",
        "The approved science course and lab combinations and the advisor’s checklist for the selected 15-credit minor.",
      ],
      groups: [
        finance_2_communication,
        finance_1_computing,
        finance_1_numeracy,
        finance_2_natural_sciences,
        finance_1_social_required,
        finance_2_social,
        finance_1_humanities_bangladesh,
        finance_1_humanities_other,
        finance_1_lfe,
        finance_1_business_core,
        finance_2_concentration_required,
        finance_2_concentration_electives,
        finance_1_capstone,
      ],
    },
    {
      sources: [
        {"label": "IUB Finance catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-finance"},
      ],
      to: "2022-Autumn",
      publishedTotal: "124–125",
      missing: [
        "The BBA Program Office’s 45-credit business core checklist for this intake. The public catalog names the requirement but does not list the courses.",
        "The approved 6-credit internship or research project checklist for this edition.",
        "Confirmation of the approved numeracy and Bangladesh-related humanities choices.",
        "The approved science course and lab combinations and the advisor’s checklist for the selected 15-credit minor.",
      ],
      groups: [
        finance_3_communication,
        finance_1_computing,
        finance_3_numeracy,
        finance_3_natural_sciences,
        finance_1_social_required,
        finance_2_social,
        finance_3_humanities_bangladesh,
        finance_3_humanities_other,
        finance_1_lfe,
        finance_3_concentration_required,
        finance_3_concentration_electives,
      ],
    },
  ],
  "international-business": [
    {
      sources: [
        {"label": "IUB International Business catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-international-business"},
      ],
      from: "2025-Autumn",
      publishedTotal: "130–131",
      missing: [
        "The approved 3-credit internship or research project checklist for this edition.",
        "The approved science course and lab combinations and the advisor’s checklist for the selected 15-credit minor.",
      ],
      groups: [
        finance_3_communication,
        finance_1_computing,
        international_business_1_numeracy,
        international_business_1_natural_sciences,
        international_business_1_social,
        finance_1_humanities_bangladesh,
        international_business_1_humanities_other,
        finance_1_lfe,
        international_business_1_business_core,
        international_business_1_concentration_required,
        international_business_1_concentration_electives,
      ],
    },
    {
      sources: [
        {"label": "IUB International Business catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-international-business"},
      ],
      from: "2023-Spring",
      to: "2025-Summer",
      publishedTotal: "124–125",
      missing: [
        "The BBA Program Office’s 42-credit business core checklist for this intake. The public catalog names the requirement but does not list the courses.",
        "The approved 3-credit internship or research project checklist for this edition.",
        "A corrected foundation checklist reconciling the 40–41-credit headline with the listed 6-credit communication group.",
        "The approved science course and lab combinations and the advisor’s checklist for the selected 15-credit minor.",
      ],
      groups: [
        finance_2_communication,
        finance_1_computing,
        international_business_1_numeracy,
        international_business_1_natural_sciences,
        international_business_1_social,
        finance_1_humanities_bangladesh,
        international_business_1_humanities_other,
        finance_1_lfe,
        international_business_2_concentration_required,
        international_business_2_concentration_electives,
      ],
    },
    {
      sources: [
        {"label": "IUB International Business catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-international-business"},
      ],
      to: "2022-Autumn",
      publishedTotal: "124–125",
      missing: [
        "The BBA Program Office’s 45-credit business core checklist for this intake. The public catalog names the requirement but does not list the courses.",
        "The approved 6-credit internship or research project checklist for this edition.",
        "The approved science course and lab combinations and the advisor’s checklist for the selected 15-credit minor.",
      ],
      groups: [
        finance_3_communication,
        finance_1_computing,
        international_business_1_numeracy,
        international_business_1_natural_sciences,
        finance_1_social_required,
        finance_2_social,
        finance_1_humanities_bangladesh,
        international_business_3_humanities_other,
        finance_1_lfe,
        international_business_3_concentration_required,
        international_business_3_concentration_electives,
      ],
    },
  ],
  "mathematics": [
    {
      sources: [
        {"label": "IUB Mathematics catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bachelor-of-science-bsc-in-mathematics"},
      ],
      scope: "reference",
      missing: [
        "The intake-dated Mathematics degree checklist with the foundation choices, the corrected compulsory core, and the number of electives required.",
        "The program’s total credits and the approved project and minor requirements for this admission term.",
      ],
      groups: [
        finance_3_communication,
        mathematics_1_computing,
        mathematics_1_numeracy,
        mathematics_1_natural_sciences,
        mathematics_1_social,
        mathematics_1_humanities,
        finance_1_lfe,
        mathematics_1_mathematics_core,
        mathematics_1_mathematics_electives,
      ],
    },
  ],
  "pharmacy": [
    {
      sources: [
        {"label": "IUB Bachelor of Pharmacy catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bachelor-of-pharmacy-bpharm"},
      ],
      scope: "reference",
      publishedTotal: 170,
      missing: [
        "The intake-dated BPharm checklist. The undated program catalog lists 170 credits.",
        "The 3-credit numeracy course and its transcript code. IUB lists a tutorial in this section without its credit value.",
      ],
      groups: [
        finance_3_communication,
        finance_1_computing,
        pharmacy_1_numeracy,
        pharmacy_1_social,
        pharmacy_1_humanities_bangladesh,
        pharmacy_1_humanities_other,
        finance_1_lfe,
        pharmacy_1_pharmacy_core,
        pharmacy_1_project,
      ],
    },
  ],
  "cen": [
    {
      sources: [
        {"label": "IUB Computer Engineering catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bsc-in-computer-engineering-cen"},
      ],
      scope: "reference",
      publishedTotal: 134,
      missing: [
        "The intake-dated Computer Engineering checklist with the eligible humanities courses.",
        "The approved 15-credit minor or specialization list and any allocation for courses also required by the degree.",
      ],
      groups: [
        finance_3_communication,
        cen_1_computing,
        mathematics_1_numeracy,
        cen_1_natural_sciences,
        cen_1_social,
        cen_1_humanities,
        cen_1_cen_core,
        cen_1_cen_electives,
        cen_1_cen_capstone,
      ],
    },
  ],
  management: [
    {
      sources: [
        {"label": "IUB General Management catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bachelor-of-business-administration-bba-in-general-management"},
      ],
      from: "2023-Spring",
      publishedTotal: "124–125",
      missing: [
        "Obtain the BBA Program Office’s corrected 42-credit business core checklist. The public course rows add to 45 credits.",
        "Obtain the foundation checklist that reconciles the published 40–41 credit total and the 6-credit communication group.",
        "Obtain the approved 3-credit internship or research project requirements, the applicable science course and lab combinations, and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        management_1_communication,
        management_1_computing,
        management_1_numeracy,
        management_1_natural_sciences,
        management_1_social_required,
        management_1_social,
        management_1_humanities_bangladesh,
        management_1_humanities_other,
        management_1_lfe,
        management_1_business_core,
        management_1_concentration_required,
        management_1_concentration_choice,
      ],
    },
    {
      sources: [
        {"label": "IUB General Management catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bachelor-of-business-administration-bba-in-general-management"},
      ],
      to: "2022-Autumn",
      publishedTotal: "124–125",
      missing: [
        "Obtain the approved 6-credit internship or research project requirements, the applicable science course and lab combinations, and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        management_2_communication,
        management_1_computing,
        management_1_numeracy,
        management_2_natural_sciences,
        management_1_social_required,
        management_1_social,
        management_1_humanities_bangladesh,
        management_1_humanities_other,
        management_1_lfe,
        management_2_business_core,
        management_2_concentration_required,
        management_2_concentration_choice,
      ],
    },
  ],
  mis: [
    {
      sources: [
        {"label": "IUB Management Information Systems catalog", "url": "https://iub.ac.bd/academics/departments/mis/programs/undergraduate-programs/bba-in-management-information-system-mis"},
      ],
      from: "2025-Autumn",
      publishedTotal: "130–131",
      missing: [
        "Ask the MIS department to identify the seventh compulsory course needed to complete the 21-credit major core for this edition.",
        "Obtain the approved 3-credit internship or research project requirements, the applicable science course and lab combinations, and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        mis_1_communication,
        management_1_computing,
        mis_1_numeracy,
        mis_1_natural_sciences,
        mis_1_social,
        management_1_humanities_bangladesh,
        mis_1_humanities_other,
        management_1_lfe,
        mis_1_business_core,
        mis_1_concentration_required,
        mis_1_concentration_choice,
      ],
    },
    {
      sources: [
        {"label": "IUB Management Information Systems catalog", "url": "https://iub.ac.bd/academics/departments/mis/programs/undergraduate-programs/bba-in-management-information-system-mis"},
      ],
      from: "2023-Spring",
      to: "2025-Summer",
      publishedTotal: "124–125",
      missing: [
        "Obtain the BBA Program Office’s corrected 42-credit business core checklist. The public course rows add to 45 credits.",
        "Obtain the foundation checklist that reconciles the published 40–41 credit total and the 6-credit communication group.",
        "Obtain the approved 3-credit internship or research project requirements, the applicable science course and lab combinations, and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        management_1_communication,
        management_1_computing,
        mis_1_numeracy,
        mis_2_natural_sciences,
        mis_1_social,
        management_1_humanities_bangladesh,
        mis_1_humanities_other,
        management_1_lfe,
        mis_2_business_core,
        mis_2_concentration_required,
        mis_2_concentration_choice,
      ],
    },
    {
      sources: [
        {"label": "IUB Management Information Systems catalog", "url": "https://iub.ac.bd/academics/departments/mis/programs/undergraduate-programs/bba-in-management-information-system-mis"},
      ],
      to: "2022-Autumn",
      publishedTotal: "124–125",
      missing: [
        "Obtain the older MIS intake’s 45-credit business core list and confirmation of its 3-credit live-in-field course.",
        "Obtain the approved 6-credit internship or research project requirements, the applicable science course and lab combinations, and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        mis_3_communication,
        management_1_computing,
        mis_3_numeracy,
        management_1_natural_sciences,
        management_1_social_required,
        mis_3_social,
        management_1_humanities_bangladesh,
        management_1_humanities_other,
        mis_3_concentration_required,
        mis_2_concentration_choice,
      ],
    },
  ],
  eee: [
    {
      sources: [
        {"label": "IUB Electrical & Electronic Engineering catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bachelor-of-science-bsc-in-electrical-and-electronic-engineering"},
      ],
      scope: "reference",
      publishedTotal: 140,
      missing: [
        "The cohort-dated EEE degree requirements naming the approved credits for the 69-credit core. The undated published rows add to 70 credits.",
        "A 15-credit minor or specialization checklist from the EEE department with its elective allocation rules.",
      ],
      groups: [
        eee_1_communication,
        eee_1_computing,
        eee_1_numeracy,
        eee_1_natural_sciences,
        eee_1_social,
        eee_1_humanities,
        management_1_lfe,
        eee_1_core,
        eee_1_capstone,
        eee_1_major_mathematics,
        eee_1_elective_area_1,
        eee_1_elective_area_2,
        eee_1_elective_area_3,
        eee_1_elective_area_4,
        eee_1_elective_area_5,
      ],
    },
  ],
  physics: [
    {
      sources: [
        {"label": "IUB Physics catalog", "url": "https://iub.ac.bd/academics/departments/ps/programs/undergraduate-programs/bsc-in-physics"},
      ],
      scope: "reference",
      missing: [
        "A cohort-dated Physics degree audit listing the remaining 16 credits in the 64-credit core category, the full degree credit total, and the elective and project requirements.",
        "The department’s approved humanities course pair and the approved minor checklist where applicable.",
      ],
      groups: [
        mis_1_communication,
        physics_1_computing,
        physics_1_numeracy,
        physics_1_natural_sciences,
        physics_1_social,
        physics_1_humanities,
        physics_1_physics_core,
      ],
    },
  ],
  llb: [
    {
      sources: [
        {"label": "IUB Bachelor of Law catalog", "url": "https://iub.ac.bd/academics/schools/sl/programs/undergraduate-programs/llb-hons"},
      ],
      scope: "reference",
      publishedTotal: 136,
      missing: [
        "The cohort-dated LL.B. degree audit, with the remaining 18 foundation credits and 3 theoretical law credits.",
        "Confirmation of the course code and applicability of the 3-credit live-in-field requirement for the selected intake.",
      ],
      groups: [
        llb_1_foundation_identified,
        llb_1_theory_identified,
        llb_1_drafting,
        llb_1_advocacy,
        llb_1_research,
      ],
    },
  ],
};

// Entries with an effective intake range come from IUB’s dated catalog editions.
// Entries without one are undated references.
for (const editions of Object.values(linkedCurricula)) {
  for (const record of editions) record.scope ??= record.from || record.to ? 'dated' : 'reference';
}

const seasons = ['Spring', 'Summer', 'Autumn'];

function termOrder(term) {
  const [year, semester] = term.split('-');
  return Number(year) * seasons.length + seasons.indexOf(semester);
}

export function getLinkedCurriculum(programId, term) {
  const admission = termOrder(term);
  return linkedCurricula[programId]?.find(({ from, to }) => (
    (!from || admission >= termOrder(from)) && (!to || admission <= termOrder(to))
  ));
}
