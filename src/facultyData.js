// Faculty information is structured so the school can add verified curriculum details and photographs later.
export const faculties = [
  {
    slug: "plant-science", title: "Plant Science", shortTitle: "Plant Science", level: "Grades 9–12", category: "Technical and vocational education", icon: "🌱",
    intro: "A practical learning pathway that introduces students to crops, soil, horticulture, plant protection and sustainable agricultural production.",
    objectives: ["Understand the science behind crop and plant production.", "Develop practical skills through supervised field and farm activities.", "Connect classroom learning with local agriculture and community needs."],
    subjects: [
      { name: "Crop Production", curriculum: "Study of major crops, their classification, climate and soil requirements, varieties, seed selection, land preparation, sowing, intercultural operations, harvesting and storage.", practical: ["Identify locally grown crops and their growth stages.", "Prepare seedbeds and practise sowing and transplanting.", "Observe crop growth and maintain a field record."] },
      { name: "Soil Science and Soil Fertility", curriculum: "Basic soil formation, physical and chemical properties, soil texture and structure, soil fertility, organic matter, manures, fertilizers, soil conservation and sustainable soil management.", practical: ["Collect and identify soil samples.", "Practise simple soil texture and pH observations.", "Prepare compost and identify common organic manures."] },
      { name: "Horticulture", curriculum: "Principles of fruit, vegetable, ornamental and nursery production; propagation; planting materials; garden planning; and post-harvest handling.", practical: ["Prepare nursery beds and potting mixtures.", "Practise seed propagation and basic vegetative propagation.", "Establish and maintain a seasonal vegetable plot."] },
      { name: "Plant Protection", curriculum: "Introduction to common crop pests, diseases and weeds; symptoms; prevention; integrated pest management; safe handling and responsible use of plant-protection methods.", practical: ["Identify common pests, diseases and weeds in the field.", "Prepare a pest and disease observation record.", "Demonstrate non-chemical and preventive management methods."] },
      { name: "Agricultural Engineering and Farm Management", curriculum: "Basic farm tools and machinery, irrigation and drainage, farm planning, agricultural records, input management and farm economics.", practical: ["Identify and safely use common hand tools.", "Demonstrate basic irrigation methods.", "Prepare a simple crop calendar and farm-cost record."] }
    ],
    practicalAreas: ["School garden and crop plots", "Nursery establishment and plant propagation", "Soil sampling and compost preparation", "Crop, pest and disease identification", "Farm visits, demonstrations and project records"],
    careers: ["Agriculture and horticulture technician", "Nursery or farm entrepreneur", "Further study in agriculture and plant science", "Community-based agricultural extension support"],
    note: "Subject titles, grade-wise allocation, hours and assessment must be checked against the school's currently approved curriculum and the applicable NEB/CTEVT documents before publication."
  },
  {
    slug: "pure-science", title: "Pure Science", shortTitle: "Pure Science", level: "Grades 11–12", category: "Higher secondary faculty", icon: "🔬",
    intro: "A science-focused pathway that develops scientific understanding, analytical thinking and laboratory skills through the study of physical and biological sciences.",
    objectives: ["Build a strong foundation in scientific concepts and methods.", "Develop observation, measurement, experimentation and analytical skills.", "Prepare learners for further study in science, health, technology and related fields."],
    subjects: [
      { name: "Physics", curriculum: "Core areas commonly include mechanics, heat and thermodynamics, waves and optics, electricity, magnetism and modern physics, with mathematical problem-solving.", practical: ["Use instruments to measure physical quantities.", "Perform experiments related to mechanics, heat, optics and electricity.", "Record observations, calculate results and discuss experimental errors."] },
      { name: "Chemistry", curriculum: "Core areas commonly include physical, inorganic and organic chemistry, chemical calculations, atomic structure, bonding, reactions and applications of chemistry.", practical: ["Practise laboratory safety and apparatus handling.", "Carry out selected qualitative and quantitative experiments.", "Prepare laboratory records and interpret observations."] },
      { name: "Biology", curriculum: "Study of living organisms and life processes, including cell biology, diversity, plant and animal physiology, genetics, ecology and relevant applied topics.", practical: ["Use a microscope and prepare or observe slides.", "Study specimens, models and biological structures.", "Conduct simple experiments and maintain practical records."] },
      { name: "Mathematics", curriculum: "Mathematical foundations and applications commonly covering algebra, functions, trigonometry, coordinate geometry, calculus, vectors, statistics and probability.", practical: ["Solve structured and application-based problems.", "Use graphs, tables and mathematical models to interpret data.", "Complete investigations and assignments using mathematical reasoning."] },
      { name: "English and Nepali", curriculum: "Language, communication, reading, writing, comprehension and literary study as prescribed in the applicable Grade 11–12 curriculum.", practical: ["Prepare reports and presentations.", "Practise academic writing and oral communication.", "Discuss and interpret prescribed texts."] }
    ],
    practicalAreas: ["Physics laboratory experiments", "Chemistry laboratory and safety practice", "Biology microscopy and specimen study", "Mathematical investigations and data interpretation", "Science projects and presentations"],
    careers: ["Further study in physical or biological sciences", "Health and life-science pathways", "Engineering and technology pathways (subject and entrance requirements apply)", "Research and science-related careers"],
    note: "This is a general subject overview. The final subject combination, optional subjects, credit hours and practical assessment must follow the school's approved NEB curriculum."
  },
  {
    slug: "management", title: "+2 Management", shortTitle: "Management", level: "Grades 11–12", category: "Higher secondary faculty", icon: "📊",
    intro: "A pathway introducing students to business, accounting, economics and organisational decision-making, with an emphasis on communication and practical problem-solving.",
    objectives: ["Understand basic business and economic concepts.", "Develop financial, analytical and communication skills.", "Apply classroom learning to business situations and everyday decisions."],
    subjects: [
      { name: "Accountancy", curriculum: "Accounting principles, source documents, journal and ledger, trial balance, financial statements and interpretation of basic financial information.", practical: ["Prepare journal entries and ledger accounts.", "Prepare trial balances and basic financial statements.", "Work through sample business transactions and accounting exercises."] },
      { name: "Business Studies", curriculum: "Business concepts, forms of organisation, management functions, entrepreneurship, business environment and business operations.", practical: ["Prepare a simple business plan.", "Study a local business and its operations.", "Present a case study on an enterprise."] },
      { name: "Economics", curriculum: "Basic economic concepts, demand and supply, markets, production, national income, money, banking and economic development as prescribed.", practical: ["Interpret simple economic tables and graphs.", "Observe local market prices and prepare a short report.", "Discuss economic issues using examples."] },
      { name: "Business Mathematics", curriculum: "Mathematical tools used in business contexts, such as commercial arithmetic, percentages, interest, ratios, statistics and other prescribed topics.", practical: ["Solve commercial arithmetic problems.", "Calculate interest, discounts and percentage changes.", "Organise and interpret simple business data."] },
      { name: "English and Nepali", curriculum: "Language and communication skills, comprehension, writing and prescribed literary texts.", practical: ["Prepare business-style letters and reports.", "Deliver presentations and participate in discussions.", "Practise clear written and oral communication."] }
    ],
    practicalAreas: ["Accounting exercises and financial statement preparation", "Local business observation and case studies", "Mini business-plan development", "Market surveys and data presentation", "Group projects and presentations"],
    careers: ["Further study in management, business and commerce", "Entrepreneurship and small-business development", "Banking, accounting and administrative pathways (subject to further qualifications)", "Marketing and business services"],
    note: "Subject names and combinations can vary by school and NEB subject choices. Confirm the current approved combination with the school."
  },
  {
    slug: "humanities", title: "+2 Humanities", shortTitle: "Humanities", level: "Grades 11–12", category: "Higher secondary faculty", icon: "🌍",
    intro: "A multidisciplinary pathway for understanding people, society, culture, communication and social change through the humanities and social sciences.",
    objectives: ["Develop critical understanding of social and cultural issues.", "Strengthen research, communication and interpretation skills.", "Encourage responsible citizenship and informed participation in society."],
    subjects: [
      { name: "Sociology", curriculum: "Society, culture, social institutions, socialisation, social stratification, social change and contemporary social issues.", practical: ["Conduct a small community observation or interview activity.", "Prepare a short report on a social issue.", "Discuss social institutions and local examples."] },
      { name: "Rural Development", curriculum: "Concepts of development, rural society, participation, local institutions, livelihoods, planning and community development approaches.", practical: ["Map local resources and community institutions.", "Prepare a simple community profile.", "Study a local development activity."] },
      { name: "Mass Communication / Journalism", curriculum: "Communication processes, media forms, news and information, reporting, media literacy and responsible communication where offered.", practical: ["Write a short news report or feature.", "Practise interviewing and fact checking.", "Prepare a class newsletter or media presentation."] },
      { name: "Population Studies", curriculum: "Population concepts, distribution, composition, migration, demographic change and relationships between population and development.", practical: ["Interpret simple population tables and charts.", "Prepare a small survey questionnaire.", "Present findings from secondary data."] },
      { name: "English and Nepali", curriculum: "Language, literature, comprehension, writing and communication as prescribed in the applicable curriculum.", practical: ["Prepare essays, reports and presentations.", "Participate in discussion and debate.", "Practise critical reading of texts."] }
    ],
    practicalAreas: ["Community observation and interview exercises", "Social issue reports and presentations", "Population data interpretation", "Media literacy and reporting exercises", "Group discussion, debate and project work"],
    careers: ["Further study in social sciences and humanities", "Community development and social services", "Media, communication and journalism (with further training)", "Public service and research pathways"],
    note: "The subjects shown are examples of humanities areas, not a confirmation that every subject is currently offered. Publish only the school's approved NEB subject combination."
  },
  {
    slug: "education", title: "+2 Education", shortTitle: "Education", level: "Grades 11–12", category: "Higher secondary faculty", icon: "📚",
    intro: "A pathway that introduces learners to education, teaching and learning, human development and the role of schools in society.",
    objectives: ["Understand key concepts and purposes of education.", "Explore how children and young people learn and develop.", "Build communication, reflection and foundational teaching-related skills."],
    subjects: [
      { name: "Foundations of Education", curriculum: "Meaning, nature, aims and functions of education; philosophical, sociological and historical foundations; and education in the national context.", practical: ["Observe classroom and school activities.", "Prepare a short report on the role of education in the community.", "Discuss educational issues using local examples."] },
      { name: "Child Development and Learning", curriculum: "Basic principles of growth and development, learning processes, individual differences and factors affecting learning.", practical: ["Prepare observation notes on learning activities.", "Discuss age-appropriate learning examples.", "Create a simple learner-support activity."] },
      { name: "Pedagogy and Teaching Methods", curriculum: "Teaching-learning processes, lesson planning, teaching strategies, classroom interaction and assessment concepts.", practical: ["Prepare a sample lesson plan.", "Practise a short micro-teaching session.", "Develop teaching-learning materials."] },
      { name: "Educational Assessment", curriculum: "Purposes and principles of assessment, classroom assessment methods, feedback and interpretation of learner progress.", practical: ["Prepare sample questions and a marking guide.", "Design a simple assessment rubric.", "Practise constructive feedback."] },
      { name: "English and Nepali", curriculum: "Language, communication, comprehension, writing and prescribed literary study.", practical: ["Prepare written assignments and presentations.", "Practise public speaking and discussion.", "Develop clear instructional communication."] }
    ],
    practicalAreas: ["Classroom observation", "Lesson planning and micro-teaching", "Teaching-learning material preparation", "Assessment tool design", "Reflection journals and education projects"],
    careers: ["Further study in education and related disciplines", "Teaching pathways after meeting required qualifications", "Education support and community learning roles", "Training and educational administration pathways"],
    note: "This is an illustrative overview. Confirm the school's approved subjects and current NEB curriculum before treating this list as official."
  },
  {
    slug: "general-education", title: "General Education", shortTitle: "General Education", level: "Nursery–Grade 10", category: "School level", icon: "🎓",
    intro: "A broad school-level programme that supports foundational literacy, numeracy, scientific understanding, social awareness, creativity and personal development.",
    objectives: ["Build strong foundations in language, mathematics and core learning areas.", "Encourage curiosity, creativity, collaboration and responsible behaviour.", "Prepare learners for the SEE and informed choices about further study."],
    subjects: [
      { name: "Languages (English and Nepali)", curriculum: "Listening, speaking, reading, writing, grammar, vocabulary and age-appropriate literature.", practical: ["Reading and speaking activities.", "Creative writing, presentations and recitation.", "Class discussions and language projects."] },
      { name: "Mathematics", curriculum: "Number, arithmetic, algebra, geometry, measurement, statistics and problem-solving at the relevant grade level.", practical: ["Measurement and geometry activities.", "Collect and interpret simple class data.", "Solve real-life mathematical problems."] },
      { name: "Science and Technology", curriculum: "Scientific concepts, living and non-living things, matter, energy, environment, health and technology appropriate to each grade.", practical: ["Observation and simple classroom experiments.", "Use models, charts and demonstrations.", "Environment and science project work."] },
      { name: "Social Studies", curriculum: "Society, history, geography, culture, civic responsibilities, environment and contemporary social understanding.", practical: ["Map work and local-area study.", "Community interviews and project reports.", "Civic and cultural learning activities."] },
      { name: "Health, Physical and Creative Education", curriculum: "Personal health, physical fitness, games, arts, creativity, life skills and age-appropriate wellbeing education.", practical: ["Games, sports and fitness activities.", "Art, craft, music and creative projects.", "Health, hygiene and safety demonstrations."] }
    ],
    practicalAreas: ["Classroom activities and project-based learning", "Science demonstrations and experiments", "Sports, arts and cultural programmes", "Reading, writing and communication activities", "Community and environmental projects"],
    careers: ["Progression to Grades 11–12 and technical pathways", "Preparation for further academic or vocational study", "Development of transferable life and learning skills"],
    note: "Subject names and content vary by grade. The grade-wise curriculum should be linked to the latest approved national curriculum and the school's annual teaching plan."
  }
];

export const facultyPhotoFallbacks = [
  { src: "/images/campus.jpg", alt: "Triveni Secondary School campus" },
  { src: "/images/classroom.jpg", alt: "Classroom learning at Triveni Secondary School" },
  { src: "/images/library.jpg", alt: "School library and learning resources" }
];
