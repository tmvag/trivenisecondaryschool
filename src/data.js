// Central source of truth for school information and website content.
export const school = {
  name: "Triveni Secondary School",
  nepaliName: "त्रिवेणी माध्यमिक विद्यालय",
  address: "Tallo Katari, Katari Municipality–4, Udayapur District, Koshi Province, Nepal",
  shortAddress: "Tallo Katari, Katari–4, Udayapur",
  schoolCode: "03450154",
  phone: "035-450-154",
  phoneLink: "tel:035450154",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Triveni+Secondary+School+Katari+Udayapur+Nepal",
  principal: "Gyanendra Bahadur Karki",
  principalTitle: "Principal",
  description: "A community school committed to quality education, practical learning, discipline and the all-round development of every student.",
  principalMessage: "We are committed to providing an inclusive and supportive learning environment where students build knowledge, develop practical skills and grow into responsible citizens. We welcome students, parents and community members to work with us in making learning meaningful."
};

export const navigation = [
  { label: "Home", to: "/" }, { label: "About", to: "/about" },
  { label: "Programs", to: "/programs" }, { label: "Principal", to: "/principal" }, { label: "Teachers", to: "/teachers" },
  { label: "Notices", to: "/notices" }, { label: "Documents", to: "/documents" }, { label: "Gallery", to: "/gallery" },
  { label: "Admissions", to: "/admissions" }
];

export const programs = [
  { title: "General Education", classes: "Nursery – Grade 10", category: "School Level", description: "Foundational learning across languages, mathematics, science, social studies and other core subjects, including preparation for the Secondary Education Examination (SEE).", icon: "01" },
  { title: "Plant Science", classes: "Grades 9 – 12", category: "Technical Education", description: "Technical and practical education in plant science, agriculture, horticulture and related fields, connecting classroom learning with real-world applications.", icon: "02" },
  { title: "Pure Science", classes: "Grades 11 – 12", category: "+2 Faculty", description: "Higher-secondary science learning with core areas including Physics, Chemistry, Biology and Mathematics.", icon: "03" },
  { title: "+2 Management", classes: "Grades 11 – 12", category: "+2 Faculty", description: "Learning in accounting, business studies, economics and the fundamentals of management.", icon: "04" },
  { title: "+2 Humanities", classes: "Grades 11 – 12", category: "+2 Faculty", description: "A study pathway focused on society, social sciences, languages and critical understanding.", icon: "05" },
  { title: "+2 Education", classes: "Grades 11 – 12", category: "+2 Faculty", description: "An introduction to education, teaching and learning, and the foundations of child development.", icon: "06" }
];

export const slides = [
  {
    image: "/slideimages/arialview.png",
    eyebrow: "WELCOME TO TRIVENI SECONDARY SCHOOL",
    title: "Learning Today,",
    highlight: "Leading Tomorrow.",
    description: "A welcoming learning community where knowledge, practical skills and strong values prepare every student for a brighter future."
  },
  {
    image: "/slideimages/assembly.png",
    eyebrow: "OUR SCHOOL COMMUNITY",
    title: "Together We Learn,",
    highlight: "Together We Grow.",
    description: "Building confidence, discipline and a spirit of teamwork through shared experiences and active participation."
  },
  {
    image: "/slideimages/gate.png",
    eyebrow: "WELCOME TO OUR CAMPUS",
    title: "A Gateway to",
    highlight: "New Possibilities.",
    description: "Step into a supportive environment that encourages curiosity, personal growth and lifelong learning."
  },
  {
    image: "/slideimages/mala.png",
    eyebrow: "ROOTED IN VALUES",
    title: "Tradition, Knowledge",
    highlight: "and Progress.",
    description: "Honouring our school community and values while inspiring learners to shape a responsible and successful future."
  }
];

// Add new albums at the TOP of this list so the newest collection appears first.
export const galleryAlbums = [
  {
    id: "school-events",
    category: "EVENTS & ACTIVITIES",
    title: "School Events & Activities",
    description: "Shared moments from school gatherings, assemblies and community life.",
    photos: [
      { src: "/slideimages/assembly.png", alt: "Students gathered for a school assembly", title: "School Assembly" },
      { src: "/slideimages/mala.png", alt: "School community and cultural moment", title: "School Community" }
    ]
  },
  {
    id: "academic-programs",
    category: "PROGRAMS & LEARNING",
    title: "Academic Programs",
    description: "A look inside the learning spaces and academic environment supporting our students.",
    photos: [
      { src: "/images/classroom.jpg", alt: "Classroom learning environment", title: "Classroom Learning" },
      { src: "/images/library.jpg", alt: "School library and reading space", title: "Library & Reading" }
    ]
  },
  {
    id: "campus",
    category: "CAMPUS & FACILITIES",
    title: "Our Campus",
    description: "Explore the school grounds, campus setting and spaces where learning happens.",
    photos: [
      { src: "/images/campus.jpg", alt: "Triveni Secondary School campus", title: "School Campus" },
      { src: "/slideimages/gate.png", alt: "Entrance to the school campus", title: "School Entrance" },
      { src: "/slideimages/arialview.png", alt: "Aerial view of the school", title: "Campus Overview" }
    ]
  }
];

// DEMO CONTENT: Replace or remove this sample before publishing real vacancies.
export const notices = [
  {
    id: "demo-plant-science-teacher-vacancy",
    slug: "demo-plant-science-teacher-vacancy",
    title: "Teacher Required – Plant Science",
    description: "Demo vacancy announcement for a Plant Science teacher. Applicants must be M.Sc. Ag. graduates.",
    category: "Demo Notice",
    date: "24 December 2026 (Demo)",
    isoDate: "2026-12-24",
    article: [
      "DEMO NOTICE — THIS IS SAMPLE CONTENT, NOT AN OFFICIAL OR ACTIVE VACANCY ANNOUNCEMENT. It is displayed to demonstrate how a recruitment notice will appear on the school website.",
      "Triveni Secondary School is shown as seeking applications for a Plant Science teaching position. The required academic qualification for this sample notice is a Master of Science in Agriculture (M.Sc. Ag.) degree. Applicants must be M.Sc. Ag. graduates.",
      "Before this notice is published as an official vacancy, the school must confirm the position, number of vacancies, any additional eligibility requirements, application procedure, required documents, submission deadline, remuneration and official contact details.",
      "Please do not treat this sample as an invitation to apply. The school should replace this demo text with verified recruitment information before announcing any actual vacancy."
    ]
  }
];

export const galleryImages = [
  { src: "/images/campus.jpg", alt: "Triveni Secondary School campus", title: "School Campus" },
  { src: "/images/classroom.jpg", alt: "Classroom at Triveni Secondary School", title: "Classroom Learning" },
  { src: "/images/library.jpg", alt: "Library and reading space", title: "Library" },
  { src: "/images/school-emblem.jpg", alt: "Triveni Secondary School emblem", title: "School Emblem", contain: true }
];
