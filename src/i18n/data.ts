// Todo el contenido editable del portafolio vive en este archivo.
// Regla: no se inventan experiencias, métricas ni certificaciones.

export const SITE = {
  url: "https://francisco-acosta.vercel.app",
  name: "Francisco Acosta",
  fullName: "Francisco Nakú Acosta Zárate",
  email: "fconakuaz@gmail.com",
  linkedin:
    "https://www.linkedin.com/in/francisco-nak%C3%BA-acosta-z%C3%A1rate-a2693681/",
  github: "https://github.com/fconakuaz",
};

export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];
type L = Record<Lang, string>;

export interface SkillGroup {
  id: string;
  icon: string;
  title: L;
  blurb?: L;
  items: string[];
}

/* ---------------------------------- Skills --------------------------------- */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "frontend", icon: "monitor",
    title: { es: "Frontend", en: "Frontend" },
    blurb: { es: "Interfaces rápidas, accesibles y fáciles de mantener.", en: "Fast, accessible and maintainable interfaces." },
    items: ["JavaScript", "TypeScript", "React", "Next.js", "HTML5", "CSS3", "Responsive Web Design"],
  },
  {
    id: "backend", icon: "server",
    title: { es: "Backend", en: "Backend" },
    blurb: { es: "Mi stack preferido: TypeScript, Node.js y NestJS.", en: "My preferred stack: TypeScript, Node.js and NestJS." },
    items: ["Node.js", "NestJS", "REST APIs", "GraphQL", "Java", "Spring Framework"],
  },
  {
    id: "data", icon: "database",
    title: { es: "Datos y mensajería", en: "Databases & messaging" },
    items: ["PostgreSQL", "SQL", "NoSQL", "Redis", "RabbitMQ", "Database design", "Caching strategies", "Asynchronous processing", "Message-driven architectures"],
  },
  {
    id: "devops", icon: "git-branch",
    title: { es: "DevOps y CI/CD", en: "DevOps & CI/CD" },
    items: ["Git", "GitHub", "GitLab", "GitHub Actions", "GitLab CI/CD", "Docker", "Kubernetes", "Terraform", "Automated testing", "Deployment pipelines", "Infrastructure as Code"],
  },
  {
    id: "ai-assisted", icon: "sparkles",
    title: { es: "Desarrollo asistido por IA", en: "AI-assisted engineering" },
    items: ["GitHub Copilot", "Claude Code", "Spec-Driven Development", "Spec Kit", "AI agents", "Prompt engineering", "AI-assisted code reviews", "Automated testing with AI"],
  },
];

export const CLOUD = {
  platforms: ["Microsoft Azure", "Amazon Web Services", "Docker", "Kubernetes", "Tomcat"],
  aws: [
    { n: "Lambda", g: "compute" }, { n: "ECS", g: "compute" }, { n: "EKS", g: "compute" },
    { n: "API Gateway", g: "integration" }, { n: "AppSync", g: "integration" }, { n: "EventBridge", g: "integration" },
    { n: "Step Functions", g: "integration" }, { n: "SQS", g: "integration" }, { n: "SES", g: "integration" },
    { n: "DynamoDB", g: "data" }, { n: "Bedrock", g: "ai" },
    { n: "IAM", g: "security" }, { n: "Cognito", g: "security" }, { n: "CloudWatch", g: "ops" },
  ],
};

export const AI_GROUPS = [
  { icon: "boxes", title: { es: "Frameworks", en: "Frameworks" } as L, items: ["LangGraph", "Strands Agents", "AI SDKs", "Amazon Bedrock"] },
  { icon: "workflow", title: { es: "Arquitectura de agentes", en: "Agent architecture" } as L, items: ["Agent orchestration", "Tool calling", "Multi-step workflows", "State management", "Context management", "Agent memory", "Human-in-the-loop"] },
  { icon: "shield-check", title: { es: "Ejecución segura", en: "Execution & safety" } as L, items: ["Sandboxed workspaces", "Read-only environments", "Execution budgets", "Timeouts", "Permission boundaries", "Guardrails", "Controlled tool access"] },
  { icon: "list-checks", title: { es: "Evaluación", en: "Evaluation" } as L, items: ["Golden datasets", "Evaluation pipelines", "Replay testing", "LLM-as-a-judge", "Precision & recall", "False-positive analysis", "Regression testing"] },
  { icon: "activity", title: { es: "Observabilidad", en: "Observability" } as L, items: ["Splunk", "VictoriaMetrics", "Structured logging", "Metrics", "Distributed tracing", "Alerting", "Production troubleshooting"] },
  { icon: "layers", title: { es: "Infraestructura", en: "Infrastructure" } as L, items: ["Terraform", "AWS IAM", "Infrastructure as Code", "GitLab CI/CD", "Deployment automation"] },
];

/* -------------------------------- Experiencia ------------------------------- */
export interface Job {
  company: string;
  role: L | "web" | "software";
  start: string;
  end: string | null;
  place?: string;
  stack?: string;
}

export const JOBS: Job[] = [
  { company: "Softtek", role: { es: "Software Engineer / Technical Lead", en: "Software Engineer / Technical Lead" }, start: "2021-08", end: null, place: "Aguascalientes, México" },
  { company: "Gestino", role: { es: "Full Stack Java Developer", en: "Full Stack Java Developer" }, start: "2021-02", end: "2021-08", stack: "Spring, Hibernate, NodeJS, JasperReports, Bootstrap, jQuery" },
  { company: "Consorcio Peredo", role: "web", start: "2020-10", end: "2021-08", place: "México" },
  { company: "Unikasystems", role: "software", start: "2012-07", end: "2020-10" },
  { company: "Dinamo", role: "software", start: "2010-06", end: "2012-06" },
  { company: "Secretaría de Educación de Veracruz", role: "software", start: "2008-07", end: "2010-06" },
];

/** Plantilla de proyecto: llena solo los campos que quieras publicar. */
export interface Project {
  name: string;
  /** Captura real (en /public) o ilustración generada. */
  image?: { src: string; depth?: string; alt: L };
  art?: "time" | "rewards" | "ops";
  description?: L;
  technologies?: string[];
  link?: string;
}

// No se publican detalles confidenciales, código, clientes ni arquitectura interna.
export const PROJECTS: Project[] = [
  {
    name: "Logra",
    image: {
      src: "/projects/logra.webp",
      depth: "/projects/logra.depth.png",
      alt: { es: "Sitio de los Premios LOGRA en un navegador", en: "The LOGRA Awards website in a browser" },
    },
    description: {
      es: "Plataforma de los Premios LOGRA, que reconoce las mejores acciones de sostenibilidad empresarial.",
      en: "Platform for the LOGRA Awards, which recognize the best corporate sustainability actions.",
    },
    technologies: ["Next.js", "React"],
  },
  { name: "MyWorkTime", art: "time" },
  { name: "MyRewards", art: "rewards" },
  { name: "MyOperations", art: "ops" },
];

export const LEADERSHIP: { icon: string; t: L }[] = [
  { icon: "compass", t: { es: "Decisiones técnicas", en: "Technical decision-making" } },
  { icon: "users", t: { es: "Coordinación de equipo", en: "Team coordination" } },
  { icon: "list-checks", t: { es: "Priorización de tareas", en: "Task prioritization" } },
  { icon: "git-pull-request", t: { es: "Revisiones de código", en: "Code reviews" } },
  { icon: "workflow", t: { es: "Discusiones de arquitectura", en: "Architecture discussions" } },
  { icon: "lightbulb", t: { es: "Resolución de problemas", en: "Problem solving" } },
  { icon: "file-text", t: { es: "Documentación técnica", en: "Technical documentation" } },
  { icon: "repeat", t: { es: "Colaboración ágil", en: "Agile collaboration" } },
  { icon: "gauge", t: { es: "Requisitos cambiantes", en: "Changing requirements" } },
  { icon: "message-square", t: { es: "Comunicación con stakeholders", en: "Stakeholder communication" } },
  { icon: "handshake", t: { es: "Mentoría", en: "Mentoring & knowledge sharing" } },
];

export const ADR = {
  title: "ADR-001: Use a message queue for email notifications",
  status: "Example",
  rows: [
    ["Context", "The API sends emails when an order changes. The email provider is sometimes slow, and requests wait for it."],
    ["Decision", "Publish an event to a queue. A separate worker sends the email."],
    ["Consequences", "The API responds faster and can retry failures. We now have one more component to run and monitor."],
    ["Alternatives", "Send emails inside the request (simple, but slow and fragile). Use a cron job (easy, but delayed)."],
  ] as [string, string][],
};

export const COMMUNICATION = [
  { topic: "API design", text: "I prefer small, clear endpoints. I version the API from the start, because changing a public contract later is expensive." },
  { topic: "Trade-offs", text: "A cache makes reads faster, but the data can be stale. Before adding one, I ask how old the data can be." },
  { topic: "Debugging", text: "First I reproduce the problem. Then I check logs and metrics, and I change one thing at a time." },
  { topic: "Database choice", text: "I start with PostgreSQL. It is reliable and flexible, and I only add another database when I have a clear reason." },
];

export const EDUCATION = [
  { school: "Laboratorio Nacional de Informática Avanzada (LANIA)", es: "Maestría en Redes y Sistemas Integrados (Ciencias de la Computación)", en: "Master's Degree in Networks and Integrated Systems (Computer Science)" },
  { school: "Universidad Filadelfia de México", es: "Ingeniería en Sistemas Computacionales", en: "Computer Systems Engineering" },
];

export const CERTS = [
  "Claude Academy: Claude Code 101",
  "Diseño de interfaz (UI) esencial",
  "Crea un chatbot con Power Virtual Agents de Microsoft",
  "Networking Academy Learn-A-Thon 2023",
];

const roleWord = {
  es: { web: "Desarrollador web", software: "Desarrollador de Software" },
  en: { web: "Web Developer", software: "Software Developer" },
};

/* ----------------------------------- Textos --------------------------------- */
export const t = {
  es: {
    htmlLang: "es",
    title: "Francisco Acosta | Senior Full Stack Engineer y Technical Lead",
    description:
      "Ingeniero de software con 18 años de experiencia. Full stack con TypeScript, React, Next.js, Node.js y NestJS. Technical Lead. Disponible para trabajo remoto internacional.",
    nav: { about: "Sobre mí", skills: "Habilidades", cloud: "Nube", experience: "Experiencia", projects: "Proyectos", ai: "IA", leadership: "Liderazgo", contact: "Contacto" },
    skip: "Saltar al contenido",
    hello: "Hola, soy",
    role: "Senior Full Stack Software Engineer · Technical Lead",
    tagline: "Diseño y construyo aplicaciones web con TypeScript, React, Next.js y NestJS. Lidero equipos técnicos y desarrollo con IA, agentes y servicios en la nube.",
    availability: "Disponible para trabajo remoto con equipos internacionales (tiempo completo o freelance).",
    location: "Xalapa, Veracruz, México",
    aboutTitle: "Sobre mí",
    about: [
      "Soy ingeniero de software con 18 años de experiencia diseñando, desarrollando, manteniendo y mejorando soluciones de software.",
      "Mi base más fuerte es JavaScript y TypeScript, sobre todo full stack con React, Next.js, Node.js y NestJS. He trabajado con equipos distribuidos, decisiones técnicas, arquitectura de aplicaciones, integraciones, bases de datos, nube y pipelines de CI/CD.",
      "Como Technical Lead he participado en decisiones técnicas, coordinación del equipo y calidad de código, ayudando a los equipos a entregar software. También incorporo desarrollo asistido por IA, flujos con agentes y Spec-Driven Development en mi trabajo.",
      "Me gusta resolver problemas técnicos complejos, aprender tecnologías nuevas y construir software confiable y fácil de mantener.",
    ],
    years: "años de experiencia",
    skillsTitle: "Habilidades técnicas",
    cloudTitle: "Nube y DevOps",
    aiTitle: "Ingeniería de IA y sistemas con agentes",
    aiText: "Cómo diseño, ejecuto y evalúo sistemas con agentes de IA, de punta a punta.",
    experienceTitle: "Experiencia y proyectos",
    present: "Presente",
    roles: roleWord.es,
    projectsTitle: "Proyectos destacados",
    projectsText: "Algunos de los productos en los que he trabajado.",
    cloudText: "Nube, contenedores y servicios de AWS que uso para construir y operar aplicaciones.",
    awsTitle: "Servicios de AWS",
    platformsTitle: "Plataformas",
    techs: "tecnologías",
    statCompanies: "empresas",
    statDegree: "maestría en redes y sistemas",
    leadershipTitle: "Ingeniería y liderazgo",
    leadershipText: "Me importa explicar por qué se tomó una decisión técnica, no solo cómo se implementó.",
    decisionsTitle: "Arquitectura y decisiones de ingeniería",
    decisionsText: "Documento las decisiones importantes con ADRs. Este es un ejemplo del formato, no es de un proyecto real.",
    commTitle: "Comunicación técnica",
    commText: "Ejemplos cortos de cómo explico decisiones técnicas en inglés.",
    educationTitle: "Educación y certificaciones",
    certsTitle: "Certificaciones",
    contactTitle: "Contacto",
    contactText: "¿Tienes un proyecto o una oportunidad? Escríbeme por correo o conecta conmigo en LinkedIn.",
    langSwitch: { label: "English", href: "/en/" },
    footer: "Todos los derechos reservados.",
    months: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
  en: {
    htmlLang: "en",
    title: "Francisco Acosta | Senior Full Stack Engineer & Technical Lead",
    description:
      "Software engineer with 18 years of experience. Full stack with TypeScript, React, Next.js, Node.js and NestJS. Technical Lead. Available for remote work with international teams.",
    nav: { about: "About", skills: "Skills", cloud: "Cloud", experience: "Experience", projects: "Projects", ai: "AI", leadership: "Leadership", contact: "Contact" },
    skip: "Skip to content",
    hello: "Hi, I'm",
    role: "Senior Full Stack Software Engineer · Technical Lead",
    tagline: "I design and build web applications with TypeScript, React, Next.js and NestJS. I lead technical teams and build with AI, agents and cloud services.",
    availability: "Available for remote work with international teams (full-time or freelance).",
    location: "Xalapa, Veracruz, Mexico",
    aboutTitle: "About me",
    about: [
      "I am a software engineer with 18 years of experience designing, developing, maintaining and improving software solutions.",
      "My strongest background is JavaScript and TypeScript, especially full-stack work with React, Next.js, Node.js and NestJS. I have worked with distributed teams, technical decisions, application architecture, integrations, databases, cloud environments and CI/CD pipelines.",
      "As a Technical Lead, I take part in technical decisions, team coordination and code quality, and I help teams deliver software. I am also adding AI-assisted development, agentic workflows and Spec-Driven Development to my work.",
      "I enjoy solving complex technical problems, learning new technologies and building reliable, maintainable software.",
    ],
    years: "years of experience",
    skillsTitle: "Technical skills",
    cloudTitle: "Cloud & DevOps",
    aiTitle: "AI Engineering & Agentic Systems",
    aiText: "How I design, run and evaluate AI agent systems, end to end.",
    experienceTitle: "Experience & projects",
    present: "Present",
    roles: roleWord.en,
    projectsTitle: "Featured projects",
    projectsText: "Some of the products I have worked on.",
    cloudText: "Cloud, containers and AWS services I use to build and run applications.",
    awsTitle: "AWS services",
    platformsTitle: "Platforms",
    techs: "technologies",
    statCompanies: "companies",
    statDegree: "master's degree in networks & systems",
    leadershipTitle: "Engineering & Leadership",
    leadershipText: "I care about explaining why a technical decision was made, not only how it was implemented.",
    decisionsTitle: "Architecture & engineering decisions",
    decisionsText: "I document important decisions with ADRs. This is an example of the format. It is not from a real project.",
    commTitle: "Technical communication",
    commText: "Short examples of how I explain technical decisions in English.",
    educationTitle: "Education & certifications",
    certsTitle: "Certifications",
    contactTitle: "Contact",
    contactText: "Have a project or an opportunity? Email me or connect on LinkedIn.",
    langSwitch: { label: "Español", href: "/es/" },
    footer: "All rights reserved.",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
} as const;
