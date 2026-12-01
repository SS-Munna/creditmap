// Course rows are transcribed from the public IUB catalog versions linked below.
const withCourses = (group, rows) => ({
  ...group,
  courses: rows.map(([code, title, credits]) => ({ code, title, credits })),
});

const cse_1_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "all",
  credits: 9,
}, [
  ["ENG 101", "English Listening and Speaking Skills", 3],
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
]);

const cse_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CSE 100", "Computer Programming |", 3],
  ["CSE 100L", "Labwork for CSE 100", 1],
]);

const cse_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 104", "Calculus and Analytical Geometry", 3],
  ["MAT 212", "Probability & Statistics for Science and Engineering", 3],
]);

const cse_1_sciences = withCourses({
  id: "sciences",
  title: "Natural sciences",
  rule: "observed",
  note: "The catalog lists 8 credits here. The department flowchart shows PHY 111 and PHY 112 with labs. Confirm the approved physics codes for your admission term.",
}, [
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
]);

const cse_1_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["SOC 202", "Social Psychology", 3],
  ["SOC 301", "Social Science Research Methodology", 3],
  ["GED 107", "Technology, Environment and Ethics", 3],
]);

const cse_1_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "choose",
  credits: 6,
  note: "Choose two courses including one of the Bangladesh-related options.",
  options: {"requiredFrom": ["BDS 109", "NCH 101", "BPH 101", "BLA 101"], "requiredFromCredits": 3},
}, [
  ["BLA 101", "Bangla Literature and Art", 3],
  ["BDS 109", "Bangladesh 1971 Through the Lenses", 3],
  ["BNG 201", "Bangla Literature", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["NCH 101", "National Culture & Heritage I", 3],
]);

const cse_1_lfe = withCourses({
  id: "lfe",
  title: "Live-in-field experience",
  rule: "all",
  credits: 3,
}, [
  ["LFE 201", "Live-in-Field Experience (Inter-Term Course)", 3],
]);

const cse_1_core = withCourses({
  id: "core",
  title: "CSE core courses",
  rule: "all",
  credits: 68,
}, [
  ["CSE 104", "Electrical Circuit Analysis", 3],
  ["CSE 104L", "Electrical Circuit Analysis Lab", 1],
  ["CSE 200", "Computer Programming II", 3],
  ["CSE 200L", "Labwork for CSE 200", 1],
  ["CSE 201", "Discrete Mathematics", 3],
  ["CSE 203", "Data Structure", 3],
  ["CSE 203L", "Data Structure Lab", 1],
  ["CSE 204", "Digital Logic Design", 3],
  ["CSE 204L", "Digital Logic Design Lab", 1],
  ["CSE 210", "Electronics I", 3],
  ["CSE 210L", "Labwork based on CSE 210", 1],
  ["CSE 211", "Algorithms", 3],
  ["CSE 211L", "Labwork based on CSE 211", 1],
  ["CSE 213", "Object Oriented Programming", 3],
  ["CSE 213L", "Labwork based on CSE 213", 1],
  ["CSE 214", "Computer Organization and Architecture", 3],
  ["CSE 216", "Microprocessor, Interfacing and Assembly Language", 3],
  ["CSE 216L", "Labwork based on CSE 216", 1],
  ["CSE 303", "Database Management", 3],
  ["CSE 303L", "Labwork based on CSE303", 1],
  ["CSE 310", "Electronics II", 3],
  ["CSE 310L", "Labwork based on CSE 310", 1],
  ["CSE 315", "Design of Operating System", 3],
  ["CSE 316", "Computer Networks", 3],
  ["CSE 317", "Numerical Methods", 3],
  ["CSE 425", "Artificial Intelligence", 3],
  ["CSE 451", "Software Engineering", 3],
  ["CSE 451L", "Labwork on CSE451", 1],
  ["MAT 203", "Linear Algebra - Vectors and Matrices", 3],
  ["MAT 251", "Multivariable Calculus", 3],
]);

const cse_1_network_lab = withCourses({
  id: "network-lab",
  title: "Computer Networks lab",
  rule: "observed",
  note: "IUB lists 3 credits for CSE 316L. The course rows then total 71 credits and the published core requirement is 69.",
}, [
  ["CSE 316L", "Labwork based on CSE 316", 3],
]);

const cse_1_projects = withCourses({
  id: "projects",
  title: "Major projects",
  rule: "all",
  credits: 10,
}, [
  ["CSE 298", "2nd year Project", 2],
  ["CSE 398", "3rd year Project", 2],
  ["CSE 498", "Senior Project", 6],
]);

const cse_1_technical_1 = withCourses({
  id: "technical-1",
  title: "Technical electives · Software Engineering",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 307", "System Analysis and Design", 3],
  ["CSE 452", "Software Marketing", 3],
  ["CSE 453", "Software Requirement Engineering", 3],
  ["CSE 454", "Software Engineering Process Management", 3],
  ["CSE 456", "Business Process Reengineering", 3],
  ["SCM 480", "Project Management", 3],
  ["CSE 458", "Software Quality and Testing", 3],
  ["CSE 459", "Software Architecture and Component-Based Design", 3],
  ["CSE 461", "Advance topics for Application Development", 3],
  ["CSE 462", "Entrepreneurship Development", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_2 = withCourses({
  id: "technical-2",
  title: "Technical electives · Data Communication & Networking",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 400", "Data Communication", 3],
  ["CSE 401", "Signals & Systems", 3],
  ["CSE 402", "Wireless Networking & Mobile Communication", 3],
  ["CSE 403", "Network Management", 3],
  ["CSE 406", "Cryptography and Network Security", 3],
  ["CSE 407", "Telecommunication Engineering", 3],
  ["CSE 408", "Advanced Computer Network", 3],
  ["CSE 409", "Optical Fiber Communication", 3],
  ["CSE 415", "Real-time Multimedia Communication", 3],
  ["CSE 443", "Digital Signal Processing", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_3 = withCourses({
  id: "technical-3",
  title: "Technical electives · Digital System Design",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 441", "Instrumentation & measurements", 3],
  ["CSE 442", "Embedded Systems", 3],
  ["CSE 426", "Introduction to Robotics", 3],
  ["CSE 444", "Digital Electronics and Pulse Techniques", 3],
  ["CSE 446", "Digital System Design", 3],
  ["CSE 447", "Computer Peripherals & Interfacing", 3],
  ["CSE 448", "VLSI Design & Testing", 3],
  ["CSE 445", "Introduction to Nanotechnology", 3],
  ["CSE 449", "Fault Tolerant System", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_4 = withCourses({
  id: "technical-4",
  title: "Technical electives · Data Science",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 410", "Mathematical and Statistical Methods for Data Analysis", 3],
  ["CSE 417", "Data Mining and Warehouse", 3],
  ["CSE 421", "Machine learning", 3],
  ["CSE 432", "Introduction to Data Science", 3],
  ["CSE 438", "Algorithms for Mining Massive Datasets", 3],
  ["CSE 472", "Cloud Computing", 3],
  ["CSE 476", "Bayesian Data Analysis", 3],
  ["CSE 477", "Data Science for Sustainable Development", 3],
  ["CSE 478", "Business Analytics: Data Analysis and Decision Making", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_5 = withCourses({
  id: "technical-5",
  title: "Technical electives · Intelligent Systems",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 410", "Mathematical and Statistical Methods for Data Analysis", 3],
  ["CSE 420", "Image Processing", 3],
  ["CSE 421", "Machine learning", 3],
  ["CSE 423", "Theory of Fuzzy Systems", 3],
  ["CSE 424", "Neural Networks", 3],
  ["CSE 426", "Introduction to Robotics", 3],
  ["CSE 428", "Computer Vision", 3],
  ["CSE 473", "Natural Language Processing", 3],
  ["CSE 479", "Introduction to Reinforcement Learning", 3],
  ["CSE 470", "Introduction to Graphical Models", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_6 = withCourses({
  id: "technical-6",
  title: "Technical electives · Information Systems & Processing (Group A)",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 413", "Advanced Database Management Systems", 3],
  ["CSE 414", "Database Systems Implementation", 3],
  ["CSE 416", "Distributed Database Systems", 3],
  ["CSE 418", "E-commerce and Web Database", 3],
  ["CSE 436", "Multimedia Systems", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_7 = withCourses({
  id: "technical-7",
  title: "Technical electives · Information Systems & Processing (Group B)",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 433", "Introduction to Parallel Programming", 3],
  ["CSE 471", "Introduction to High Performance Computing (GPU programming)", 3],
  ["CSE 472", "Cloud Computing", 3],
  ["CSE 486", "Advanced Cloud Computing", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_8 = withCourses({
  id: "technical-8",
  title: "Technical electives · CS Theory",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 313", "Compiler Construction", 3],
  ["CSE 429", "Introduction to Operations Research", 3],
  ["CSE 435", "Computer Graphics", 3],
  ["CSE 480", "Topics in Theoretical Computer Science", 3],
  ["CSE 301", "Finite Automata and Computability", 3],
  ["CSE 481", "Algorithm in the Real World", 3],
  ["CSE 482", "Introduction to Quantum Computing", 3],
  ["CSE 483", "Introduction to Cryptography", 3],
  ["CSE 484", "Introduction to Complex Network Analysis", 3],
  ["CSE 485", "Introduction to Game Theory & Mechanism Design", 3],
  ["MAT 401", "Graph Theory", 3],
  ["MAT 420", "Computational Geometry", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_9 = withCourses({
  id: "technical-9",
  title: "Technical electives · Scientific Computing",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 421", "Machine learning", 3],
  ["CSE 410", "Mathematical and Statistical Methods for Data Analysis", 3],
  ["CSE 427", "Computer Simulation and Modeling", 3],
  ["MAT 405", "Optimization Techniques", 3],
  ["MAT 430", "Differential Equations and Dynamical Systems", 3],
  ["CSE 476", "Bayesian Data Analysis", 3],
  ["CSE 474", "Introduction of Bioinformatics", 3],
  ["CSE 475", "Introduction to Astro-informatics", 3],
  ["MAT 403", "Introduction to Mathematical Modeling", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_10 = withCourses({
  id: "technical-10",
  title: "Technical electives · Data Analytics & Digitalization",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 472", "Cloud Computing", 3],
  ["CSE 486", "Advanced Cloud Computing", 3],
  ["CSE 478", "Business Analytics: Data Analysis and Decision Making", 3],
  ["CSE 488", "Introduction to Data Visualization, Statistical Modeling and Machine Learning", 3],
  ["CSE 489", "Advanced Statistical Modeling, Machine Learning and Deep Learning", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
  ["CSE 499", "Internship Program", 3],
]);

const cse_1_technical_11 = withCourses({
  id: "technical-11",
  title: "Technical electives · Information Technology",
  rule: "observed",
  note: "Take three 3-credit courses in one area and two in other areas. Elective rows are available to mark. Confirm their depth and breadth allocation with the department.",
}, [
  ["CSE 309", "Web Programming", 3],
  ["CSE 431", "Advanced Object Oriented Programming", 3],
  ["CSE 432", "Introduction to Data Science", 3],
  ["CSE 434", "Advance Programming in UNIX", 3],
  ["CSE 463", "IT Security", 3],
  ["CSE 464", "Mobile Application Development", 3],
  ["CSE 465", "Advanced Web Programming", 3],
  ["CSE 466", "Human Computer Interaction", 3],
  ["CSE 499", "Internship Program", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
]);

const cse_2_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CSC 101", "Introduction to Computer Programming", 3],
  ["CSC 101L", "Introduction to Computer Programming Lab", 1],
]);

const cse_2_sciences = withCourses({
  id: "sciences",
  title: "Natural sciences",
  rule: "all",
  credits: 8,
}, [
  ["PHY 101", "University Physics-I", 3],
  ["PHY 101L", "University Physics-I Lab", 1],
  ["PHY 102", "University Physics-II", 3],
  ["PHY 102L", "University Physics-II Lab", 1],
]);

const cse_2_social = withCourses({
  id: "social",
  title: "Social sciences",
  rule: "choose",
  credits: 6,
  note: "Choose two courses.",
}, [
  ["ANT 101", "Introduction to Anthropology", 3],
  ["CMN 201", "Introduction to Communication", 3],
  ["ECN 200", "Introduction to Economics", 3],
  ["SOC 101", "Introductory Sociology", 3],
  ["HEA 101", "Health and Society", 3],
  ["SOC 202", "Social Psychology", 3],
]);

const cse_2_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "observed",
  note: "The 42-credit foundation total implies 6 humanities credits. The published heading gives 3 credits and omits the second list. Confirm the full humanities requirement.",
}, [
  ["NCH 101", "National Culture & Heritage I", 3],
  ["BPH 101", "Bangladesh Political History", 3],
  ["BLA 101", "Bangla Literature and Art", 3],
  ["HST 103", "History & Civilization", 3],
  ["AAT 101", "Art and Aesthetics", 3],
  ["MUS 101", "Music Appreciation", 3],
  ["FRN 101", "Elementary French I", 3],
  ["PHL 101", "Introduction to Philosophy", 3],
  ["PHL 206", "Philosophy of Religion", 3],
  ["CHI 101", "Elementary Chinese-I", 3],
]);

const cse_2_core = withCourses({
  id: "core",
  title: "CSE core courses",
  rule: "all",
  credits: 68,
}, [
  ["CSE 104", "Electrical Circuit Analysis", 3],
  ["CSE 104L", "Electrical Circuit Analysis Lab", 1],
  ["CSE 201", "Discrete Mathematics", 3],
  ["CSE 203", "Data Structure", 3],
  ["CSE 203L", "Data Structure Lab", 1],
  ["CSE 204", "Digital Logic Design", 3],
  ["CSE 204L", "Digital Logic Design Lab", 1],
  ["CSE 210", "Electronics I", 3],
  ["CSE 210L", "Labwork based on CSE 210", 1],
  ["CSE 211", "Algorithms", 3],
  ["CSE 211L", "Labwork based on CSE 211", 1],
  ["CSE 214", "Computer Organization and Architecture", 3],
  ["CSE 213", "Object Oriented Programming", 3],
  ["CSE 213L", "Labwork based on CSE 213", 1],
  ["CSE 216", "Microprocessor, Interfacing and Assembly Language", 3],
  ["CSE 216L", "Labwork based on CSE 216", 1],
  ["CSE 303", "Database Management", 3],
  ["CSE 303L", "Labwork based on CSE303", 1],
  ["CSE 307", "System Analysis and Design", 3],
  ["CSE 309", "Web Application & Internet", 3],
  ["CSE 310", "Electronics II", 3],
  ["CSE 310L", "Labwork based on CSE 310", 1],
  ["CSE 313", "Compiler Construction", 3],
  ["CSE 315", "Design of Operating System", 3],
  ["CSE 316", "Data Communication & Computer Networks", 3],
  ["CSE 316L", "Labwork based on CSE 316", 1],
  ["CSE 317", "Numerical Methods", 3],
  ["CSE 317L", "Labwork based on CSE317", 1],
  ["MAT 203", "Linear Algebra- vectors and matrices", 3],
  ["MAT 301", "Ordinary Diff Equations", 3],
]);

const cse_2_major_electives = withCourses({
  id: "major-electives",
  title: "CSE major electives",
  rule: "choose",
  credits: 12,
  note: "Choose four listed courses.",
}, [
  ["CSE 400", "Data Communication", 3],
  ["CSE 402", "Wireless Networking & Mobile Communication", 3],
  ["CSE 403", "Network Management", 3],
  ["CSE 406", "Cryptography and Network Security", 3],
  ["CSE 407", "Telecommunication Engineering", 3],
  ["CSE 408", "Advanced Computer Network", 3],
  ["CSE 409", "Optical Fiber Communication", 3],
  ["CSE 413", "Advanced Database Management Systems", 3],
  ["CSE 414", "Database Systems Implementation", 3],
  ["CSE 416", "Distributed Database Systems", 3],
  ["CSE 417", "Data Mining and Warehouse", 3],
  ["CSE 418", "E-commerce and Web Database", 3],
  ["CSE 420", "Image Processing", 3],
  ["CSE 421", "Machine learning", 3],
  ["CSE 422", "Pattern Recognition", 3],
  ["CSE 423", "Theory of Fuzzy Systems", 3],
  ["CSE 424", "Neural Networks", 3],
  ["CSE 425", "Artificial Intelligence", 3],
  ["CSE 426", "Introduction to Robotics", 3],
  ["CSE 427", "Computer Simulation and Modeling", 3],
  ["CSE 428", "Computer Vision", 3],
  ["CSE 431", "Advanced Object Oriented Programming", 3],
  ["CSE 433", "Introduction to Parallel Programming", 3],
  ["CSE 434", "Advance Programming in UNIX", 3],
  ["CSE 435", "Computer Graphics", 3],
  ["CSE 436", "Multimedia Systems", 3],
  ["CSE 437", "Theory of Computation & Automata", 3],
  ["CSE 441", "Instrumentation & measurements", 3],
  ["CSE 442", "Embedded Systems", 3],
  ["CSE 443", "Digital Signal Processing", 3],
  ["CSE 444", "Digital Electronics and Pulse Techniques", 3],
  ["CSE 446", "Digital System Design", 3],
  ["CSE 447", "Computer Peripherals & Interfacing", 3],
  ["CSE 448", "VLSI Design & Testing", 3],
  ["CSE 449", "Fault Tolerant System", 3],
  ["CSE 451", "Software Engineering", 3],
  ["CSE 452", "Software Marketing", 3],
  ["CSE 453", "Software Requirement Engineering", 3],
  ["CSE 454", "Software Engineering Process Management", 3],
  ["CSE 456", "Business Process Reengineering", 3],
  ["SCM 480", "Project Management", 3],
  ["CSE 458", "Software Quality and Testing", 3],
  ["CSE 459", "Software Architecture and Component-Based Design", 3],
  ["CSE 461", "Advance topics for Application Development", 3],
  ["CSE 462", "Entrepreneurship Development", 3],
  ["CSE 463", "IT Forensic", 3],
  ["CSE 490", "Special Topics in Computer Science & Engineering", 3],
]);

const cse_2_capstone = withCourses({
  id: "capstone",
  title: "Internship or senior project",
  rule: "observed",
  note: "The degree structure requires 6 credits. The catalog lists a 6-credit senior project and a 3-credit internship. Confirm the approved internship combination.",
}, [
  ["CSE 498", "Senior Project", 6],
  ["CSE 499", "Internship Program", 3],
]);

const cse_2_specialization_1 = withCourses({
  id: "specialization-1",
  title: "Big Data and High Performance Computing",
  rule: "observed",
  note: "This is one of the published 15-credit specializations. Confirm your chosen minor or specialization and its course allocation.",
}, [
  ["CSE 416", "Distributed Database Systems", 3],
  ["CSE 417", "Data Mining and Warehouse", 3],
  ["CSE 433", "Introduction to Parallel Programming", 3],
  ["CSE 471", "Introduction to High Performance Computing (GPU programming)", 3],
  ["CSE 472", "Cloud Computing", 3],
]);

const cse_2_specialization_2 = withCourses({
  id: "specialization-2",
  title: "Robotics and Intelligent Machine",
  rule: "observed",
  note: "This is one of the published 15-credit specializations. Confirm your chosen minor or specialization and its course allocation.",
}, [
  ["CSE 420", "Image Processing", 3],
  ["CSE 421", "Machine learning", 3],
  ["CSE 425", "Artificial Intelligence", 3],
  ["CSE 426", "Introduction to Robotics", 3],
  ["CSE 441", "Instrumentation & measurements", 3],
]);

const economics_1_computing = withCourses({
  id: "computing",
  title: "Computer skills",
  rule: "all",
  credits: 4,
}, [
  ["CIS 101", "Fundamentals of Computer System", 3],
  ["CIS 101L", "Labwork for CIS101", 1],
]);

const economics_1_numeracy = withCourses({
  id: "numeracy",
  title: "Numeracy",
  rule: "all",
  credits: 6,
}, [
  ["MAT 101", "Intermediate University Mathematics II", 3],
  ["MAT 211", "Probability & Statistics", 3],
]);

const economics_1_sciences = withCourses({
  id: "sciences",
  title: "Natural sciences",
  rule: "observed",
  note: "The catalog lists a 6–7 credit requirement. Ask the program office for the approved course and lab combinations for your intake.",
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

const economics_1_social = withCourses({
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
  ["SOC 301", "Social Science Research Methodology", 3],
]);

const economics_1_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "choose",
  credits: 6,
  note: "Choose two courses including one of the Bangladesh-related options.",
  options: {"requiredFrom": ["BDS 109", "NCH 101", "BPH 101", "BLA 101"], "requiredFromCredits": 3},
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
  ["KRN 101", "Elementary Korean", 3],
]);

const economics_1_core = withCourses({
  id: "core",
  title: "Economics core",
  rule: "all",
  credits: 51,
}, [
  ["ECN 201", "Principles of Microeconomics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["ECN 203", "Mathematics for Economics", 3],
  ["ECN 220", "Economy of Bangladesh", 3],
  ["ECN 304", "Microeconomics I", 3],
  ["ECN 305", "Macroeconomics I", 3],
  ["ECN 308", "International Trade Theory", 3],
  ["ECN 310", "Money and Banking", 3],
  ["ECN 321", "Econometrics I", 3],
  ["ECN 330", "Development Economics", 3],
  ["ECN 350", "Environmental Economics", 3],
  ["ECN 404", "Microeconomics II", 3],
  ["ECN 405", "Macroeconomics II", 3],
  ["ECN 421", "Econometrics II", 3],
  ["ECN 425", "Mathematical Economics", 3],
  ["ECN 470", "International Finance", 3],
  ["ECN 486", "Research Methodology", 3],
]);

const economics_1_economics_electives = withCourses({
  id: "economics-electives",
  title: "Economics electives",
  rule: "choose",
  credits: 18,
  note: "Choose 6 courses. The program office can allocate courses that also appear in a required category.",
}, [
  ["ECN 303", "Agricultural Economics", 3],
  ["ECN 335", "Political Economy of Development", 3],
  ["ECN 340", "Public Finance", 3],
  ["ECN 351", "Labor Economics", 3],
  ["ECN 361", "History of Economic Thoughts", 3],
  ["ECN 380", "Urban and Regional Economics", 3],
  ["ECN 382", "Health Economics", 3],
  ["ECN 385", "Industrial Organization", 3],
  ["ECN 431", "Welfare Economics", 3],
  ["ECN 435", "Game Theory", 3],
  ["ECN 441", "Natural Resource Economics", 3],
  ["ECN 442", "Gender and Development", 3],
  ["ECN 445", "Technology and Economic Development", 3],
]);

const economics_1_capstone = withCourses({
  id: "capstone",
  title: "Thesis or internship pathway",
  rule: "observed",
  note: "Complete ECN 490A for 6 credits, or complete ECN 490B and ECN 450 for 3 credits each. Confirm the allocation of ECN 450 if it appears in both categories.",
}, [
  ["ECN 490A", "Thesis", 6],
  ["ECN 450", "Project Analysis", 3],
  ["ECN 490B", "Internship", 3],
]);

const economics_2_core = withCourses({
  id: "core",
  title: "Economics core",
  rule: "all",
  credits: 45,
}, [
  ["ECN 201", "Principles of Microeconomics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["ECN 203", "Mathematics for Economics", 3],
  ["ECN 220", "Economy of Bangladesh", 3],
  ["ECN 304", "Microeconomics I", 3],
  ["ECN 305", "Macroeconomics I", 3],
  ["ECN 308", "International Trade Theory", 3],
  ["ECN 310", "Money and Banking", 3],
  ["ECN 321", "Econometrics I", 3],
  ["ECN 330", "Development Economics", 3],
  ["ECN 350", "Environmental Economics", 3],
  ["ECN 404", "Microeconomics II", 3],
  ["ECN 405", "Macroeconomics II", 3],
  ["ECN 421", "Econometrics II", 3],
  ["ECN 486", "Research Methodology", 3],
]);

const economics_2_economics_electives = withCourses({
  id: "economics-electives",
  title: "Economics electives",
  rule: "choose",
  credits: 15,
  note: "Choose 5 courses. The program office can allocate courses that also appear in a required category.",
}, [
  ["ECN 303", "Agricultural Economics", 3],
  ["ECN 335", "Political Economy of Development", 3],
  ["ECN 340", "Public Finance", 3],
  ["ECN 351", "Labor Economics", 3],
  ["ECN 361", "History of Economic Thoughts", 3],
  ["ECN 380", "Urban and Regional Economics", 3],
  ["ECN 382", "Health Economics", 3],
  ["ECN 385", "Industrial Organization", 3],
  ["ECN 425", "Mathematical Economics", 3],
  ["ECN 431", "Welfare Economics", 3],
  ["ECN 435", "Game Theory", 3],
  ["ECN 441", "Natural Resource Economics", 3],
  ["ECN 442", "Gender and Development", 3],
  ["ECN 445", "Technology and Economic Development", 3],
  ["ECN 470", "International Finance", 3],
]);

const economics_3_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "choose",
  credits: 9,
  note: "Choose 9 credits.",
}, [
  ["ENG 101", "English Listening and Speaking Skills", 3],
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
  ["ENG 106", "Advanced English Skills", 3],
  ["ENG 201", "Introduction to English Literature", 3],
]);

const economics_3_social = withCourses({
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
  ["SOC 301", "Social Science Research Methodology", 3],
  ["SOC 310", "Sociology of Organization", 3],
]);

const economics_3_humanities = withCourses({
  id: "humanities",
  title: "Humanities",
  rule: "choose",
  credits: 6,
  note: "Choose two courses including one of the Bangladesh-related options.",
  options: {"requiredFrom": ["BDS 109", "NCH 101", "BPH 101", "BLA 101"], "requiredFromCredits": 3},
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

const economics_3_core = withCourses({
  id: "core",
  title: "Economics core",
  rule: "all",
  credits: 45,
}, [
  ["ECN 201", "Principles of Microeconomics", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["ECN 203", "Mathematics for Economics", 3],
  ["ECN 220", "Economy of Bangladesh", 3],
  ["ECN 301", "Intermediate Microeconomics", 3],
  ["ECN 302", "Intermediate Macroeconomics", 3],
  ["ECN 308", "International Trade Theory", 3],
  ["ECN 310", "Money and Banking", 3],
  ["ECN 320", "Econometrics", 3],
  ["ECN 330", "Development Economics", 3],
  ["ECN 350", "Environmental Economics", 3],
  ["ECN 401", "Microeconomic Theory", 3],
  ["ECN 402", "Macroeconomic Theory", 3],
  ["ECN 470", "International Finance", 3],
  ["ECN 486", "Research Methodology", 3],
]);

const economics_3_economics_electives = withCourses({
  id: "economics-electives",
  title: "Economics electives",
  rule: "choose",
  credits: 15,
  note: "Choose 5 courses. The program office can allocate courses that also appear in a required category.",
}, [
  ["ECN 303", "Agricultural Economics", 3],
  ["ECN 335", "Political Economy of Development", 3],
  ["ECN 340", "Public Finance", 3],
  ["ECN 351", "Labor Economics", 3],
  ["ECN 361", "History of Economic Thoughts", 3],
  ["ECN 380", "Urban and Regional Economics", 3],
  ["ECN 382", "Health Economics", 3],
  ["ECN 385", "Industrial Organization", 3],
  ["ECN 420", "Applied Econometrics", 3],
  ["ECN 425", "Mathematical Economics", 3],
  ["ECN 431", "Welfare Economics", 3],
  ["ECN 435", "Game Theory", 3],
  ["ECN 441", "Natural Resource Economics", 3],
  ["ECN 442", "Gender and Development", 3],
  ["ECN 445", "Technology and Economic Development", 3],
  ["ECN 450", "Project Analysis", 3],
]);

const economics_3_capstone = withCourses({
  id: "capstone",
  title: "Research project or thesis",
  rule: "all",
  credits: 6,
}, [
  ["ECN 490", "Research Project/ Thesis", 6],
]);

const marketing_1_social_required = withCourses({
  id: "social-required",
  title: "Required social science",
  rule: "all",
  credits: 3,
}, [
  ["ECN 201", "Principles of Microeconomics", 3],
]);

const marketing_1_social = withCourses({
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

const marketing_1_humanities_bangladesh = withCourses({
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

const marketing_1_humanities_other = withCourses({
  id: "humanities-other",
  title: "Other humanities",
  rule: "observed",
  note: "IUB lists 3 credits. Its heading specifies three choices and the table contains more. Confirm the intended options with the BBA Program Office.",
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

const marketing_1_business_core = withCourses({
  id: "business-core",
  title: "Business core",
  rule: "all",
  credits: 45,
}, [
  ["ACN 201", "Principles of Accounting", 3],
  ["MKT 201", "Principles of Marketing", 3],
  ["FIN 201", "Introduction to Finance", 3],
  ["INB 301", "International Business", 3],
  ["MIS 442", "Management Information System", 3],
  ["HRM 301", "Introduction to Human Resource Management", 3],
  ["ACN 202", "Management Accounting", 3],
  ["ECN 202", "Principles of Macroeconomics", 3],
  ["MGT 330", "Introduction to Product and Operation Management", 3],
  ["MGT 201", "Principles of Management", 3],
  ["MGT 490", "Strategic Management", 3],
  ["BUS 201", "Introduction to Business", 3],
  ["BUS 202", "Business Mathematics", 3],
  ["BUS 360", "Introduction to Business Law", 3],
  ["BUS 485", "Business Research Methods", 3],
]);

const marketing_1_concentration_core = withCourses({
  id: "concentration-core",
  title: "Marketing compulsory courses",
  rule: "all",
  credits: 21,
}, [
  ["MKT 302", "Advanced Marketing Management", 3],
  ["MKT 340", "Advertising", 3],
  ["MKT 350", "Service Marketing", 3],
  ["MKT 470", "Brand Management", 3],
  ["MKT 475", "E-Marketing", 3],
  ["MKT 480", "Strategic Marketing", 3],
  ["MKT 481", "Consumer Behavior", 3],
]);

const marketing_1_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "Marketing electives",
  rule: "choose",
  credits: 6,
  note: "Choose any two courses.",
}, [
  ["MKT 330", "Sales Force Management", 3],
  ["MKT 360", "Marketing Research", 3],
  ["MKT 380", "Distribution Management", 3],
  ["MKT 401", "International Marketing", 3],
  ["MKT 450", "Product and Pricing Policies", 3],
  ["MKT 460", "Apparel Marketing and Merchandising", 3],
  ["MKT 333", "Tourism and Hospitality Marketing", 3],
  ["MKT 440", "Contemporary Issues in Marketing", 3],
]);

const marketing_2_communication = withCourses({
  id: "communication",
  title: "Communication skills",
  rule: "all",
  credits: 6,
}, [
  ["ENG 102", "English Reading Skills", 3],
  ["ENG 105", "Business English", 3],
]);

const marketing_2_humanities_other = withCourses({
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

const marketing_2_concentration_core = withCourses({
  id: "concentration-core",
  title: "Marketing compulsory courses",
  rule: "all",
  credits: 18,
}, [
  ["MKT 302", "Advanced Marketing Management", 3],
  ["MKT 340", "Advertising", 3],
  ["MKT 350", "Service Marketing", 3],
  ["MKT 481", "Consumer Behavior", 3],
  ["MKT 475", "E-Marketing", 3],
  ["MKT 480", "Strategic Marketing", 3],
]);

const marketing_2_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "Marketing electives",
  rule: "choose",
  credits: 6,
  note: "Choose any two courses.",
}, [
  ["MKT 330", "Sales Force Management", 3],
  ["MKT 360", "Marketing Research", 3],
  ["MKT 380", "Distribution Management", 3],
  ["MKT 401", "International Marketing", 3],
  ["MKT 450", "Product and Pricing Policies", 3],
  ["MKT 460", "Apparel Marketing and Merchandising", 3],
  ["MKT 470", "Brand Management", 3],
  ["MKT 333", "Tourism and Hospitality Marketing", 3],
  ["MKT 440", "Contemporary Issues in Marketing", 3],
]);

const marketing_3_concentration_core = withCourses({
  id: "concentration-core",
  title: "Marketing compulsory courses",
  rule: "all",
  credits: 12,
}, [
  ["MKT 302", "Advanced Marketing Management", 3],
  ["MKT 340", "Advertising", 3],
  ["MKT 350", "Service Marketing", 3],
  ["MKT 481", "Consumer Behavior", 3],
]);

const marketing_3_concentration_electives = withCourses({
  id: "concentration-electives",
  title: "Marketing electives",
  rule: "choose",
  credits: 6,
  note: "Choose any two courses.",
}, [
  ["MKT 330", "Sales Force Management", 3],
  ["MKT 360", "Marketing Research", 3],
  ["MKT 380", "Distribution Management", 3],
  ["MKT 401", "International Marketing", 3],
  ["MKT 450", "Product and Pricing Policies", 3],
  ["MKT 460", "Apparel Marketing and Merchandising", 3],
  ["MKT 470", "Brand Management", 3],
]);

export const otherCurricula = {
  cse: {
    "Curriculum 01": {
      sources: [
        {"label": "IUB CSE catalog", "url": "https://iub.ac.bd/academics/departments/cse/programs/undergraduate-programs/bsc-in-computer-science-and-engineering-cse"},
        {"label": "IUB CSE semester flowchart", "url": "https://iub.ac.bd/document/semester_by_semester_flow_chart_cse-bd3a5cf1-3985-4aab-8b7e-66593fb1612f.pdf"},
      ],
      totalCredits: 136,
      missing: [
        "Obtain the department’s Spring 2024 onward CSE degree audit or corrected course table for the CSE 316L credit, approved physics codes, and tutorial credit status.",
        "Confirm your specialization and the allocation of the five technical electives against the 9-credit depth and 6-credit breadth requirements.",
      ],
      groups: [
        cse_1_communication,
        cse_1_computing,
        cse_1_numeracy,
        cse_1_sciences,
        cse_1_social,
        cse_1_humanities,
        cse_1_lfe,
        cse_1_core,
        cse_1_network_lab,
        cse_1_projects,
        cse_1_technical_1,
        cse_1_technical_2,
        cse_1_technical_3,
        cse_1_technical_4,
        cse_1_technical_5,
        cse_1_technical_6,
        cse_1_technical_7,
        cse_1_technical_8,
        cse_1_technical_9,
        cse_1_technical_10,
        cse_1_technical_11,
      ],
    },
    "Curriculum 2": {
      sources: [
        {"label": "IUB CSE catalog", "url": "https://iub.ac.bd/academics/departments/cse/programs/undergraduate-programs/bsc-in-computer-science-and-engineering-cse"},
      ],
      totalCredits: 143,
      missing: [
        "Obtain the pre-Spring 2024 CSE degree audit for the second humanities course, the 6-credit internship route, and the declared 15-credit minor or specialization.",
        "Verify where a course listed in both a specialization and the core or electives belongs.",
      ],
      groups: [
        cse_1_communication,
        cse_2_computing,
        cse_1_numeracy,
        cse_2_sciences,
        cse_2_social,
        cse_2_humanities,
        cse_1_lfe,
        cse_2_core,
        cse_2_major_electives,
        cse_2_capstone,
        cse_2_specialization_1,
        cse_2_specialization_2,
      ],
    },
  },
  economics: {
    "Catalogue 3": {
      sources: [
        {"label": "IUB Economics catalog", "url": "https://iub.ac.bd/academics/departments/economics/programs/undergraduate-programs/bachelor-of-science-bsc-in-economics"},
      ],
      publishedTotal: "130–131",
      missing: [
        "Obtain the Economics degree audit for the elected thesis or internship pathway and any ECN 450 allocation.",
        "Obtain the Economics Program Office’s approved natural-science combinations and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        cse_1_communication,
        economics_1_computing,
        economics_1_numeracy,
        economics_1_sciences,
        economics_1_social,
        economics_1_humanities,
        cse_1_lfe,
        economics_1_core,
        economics_1_economics_electives,
        economics_1_capstone,
      ],
    },
    "Catalogue 2": {
      sources: [
        {"label": "IUB Economics catalog", "url": "https://iub.ac.bd/academics/departments/economics/programs/undergraduate-programs/bachelor-of-science-bsc-in-economics"},
      ],
      publishedTotal: "121–122",
      missing: [
        "Obtain the Economics degree audit for the elected thesis or internship pathway and any ECN 450 allocation.",
        "Obtain the Economics Program Office’s approved natural-science combinations and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        cse_1_communication,
        economics_1_computing,
        economics_1_numeracy,
        economics_1_sciences,
        economics_1_social,
        economics_1_humanities,
        cse_1_lfe,
        economics_2_core,
        economics_2_economics_electives,
        economics_1_capstone,
      ],
    },
    "Catalogue 1": {
      sources: [
        {"label": "IUB Economics catalog", "url": "https://iub.ac.bd/academics/departments/economics/programs/undergraduate-programs/bachelor-of-science-bsc-in-economics"},
      ],
      publishedTotal: "121–122",
      missing: [
        "Obtain the Economics Program Office’s approved natural-science combinations and the checklist for the declared 15-credit minor.",
      ],
      groups: [
        economics_3_communication,
        economics_1_computing,
        economics_1_numeracy,
        economics_1_sciences,
        economics_3_social,
        economics_3_humanities,
        cse_1_lfe,
        economics_3_core,
        economics_3_economics_electives,
        economics_3_capstone,
      ],
    },
  },
  marketing: {
    "Curriculum 3": {
      sources: [
        {"label": "IUB Marketing catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-marketing"},
      ],
      publishedTotal: "130–131",
      missing: [
        "Obtain the BBA Program Office’s 3-credit internship or research-project checklist for this intake.",
        "Obtain the BBA Program Office’s approved natural-science combinations and the checklist for the declared 15-credit minor.",
        "Confirm which courses satisfy the 3-credit other-humanities group. The heading and published choice table give different counts.",
      ],
      groups: [
        cse_1_communication,
        economics_1_computing,
        economics_1_numeracy,
        economics_1_sciences,
        marketing_1_social_required,
        marketing_1_social,
        marketing_1_humanities_bangladesh,
        marketing_1_humanities_other,
        cse_1_lfe,
        marketing_1_business_core,
        marketing_1_concentration_core,
        marketing_1_concentration_electives,
      ],
    },
    "Curriculum 2": {
      sources: [
        {"label": "IUB Marketing catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-marketing"},
      ],
      publishedTotal: "124–125",
      missing: [
        "Obtain the Marketing BBA intake checklist for its 42-credit core. IUB’s selected catalog lists the category without course rows.",
        "Obtain the BBA Program Office’s 3-credit internship or research-project checklist for this intake.",
        "Obtain the BBA Program Office’s approved natural-science combinations and the checklist for the declared 15-credit minor.",
        "Reconcile the published 40–41 foundation total with the 6-credit communication group for this version.",
      ],
      groups: [
        marketing_2_communication,
        economics_1_computing,
        economics_1_numeracy,
        economics_1_sciences,
        marketing_1_social_required,
        marketing_1_social,
        marketing_1_humanities_bangladesh,
        marketing_2_humanities_other,
        cse_1_lfe,
        marketing_2_concentration_core,
        marketing_2_concentration_electives,
      ],
    },
    "Curriculum 1": {
      sources: [
        {"label": "IUB Marketing catalog", "url": "https://iub.ac.bd/academics/undergraduate-programs/bba-in-marketing"},
      ],
      publishedTotal: "124–125",
      missing: [
        "Obtain the Marketing BBA intake checklist for its 45-credit core. IUB’s selected catalog lists the category without course rows.",
        "Obtain the BBA Program Office’s 6-credit internship or research-project checklist for this intake.",
        "Obtain the BBA Program Office’s approved natural-science combinations and the checklist for the declared 15-credit minor.",
        "Confirm which courses satisfy the 3-credit other-humanities group. The heading and published choice table give different counts.",
        "Reconcile the published 40–41 foundation total with the 6-credit communication group for this version.",
      ],
      groups: [
        marketing_2_communication,
        economics_1_computing,
        economics_1_numeracy,
        economics_1_sciences,
        marketing_1_social_required,
        marketing_1_social,
        marketing_1_humanities_bangladesh,
        marketing_1_humanities_other,
        cse_1_lfe,
        marketing_3_concentration_core,
        marketing_3_concentration_electives,
      ],
    },
  },
};

// Each edition above is selected by a dated catalog range in catalog.js, so its
// requirements are dated to the student's intake unless a group says otherwise.
for (const editions of Object.values(otherCurricula)) {
  for (const record of Object.values(editions)) record.scope ??= 'dated';
}
