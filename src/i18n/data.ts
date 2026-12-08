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

/** prod = uso en producción · personal = proyectos personales · learning = estudiando/practicando */
export type Status = "prod" | "personal" | "learning" | "worked";
export interface Skill {
  n: string;
  s?: Status;
}
const sk = (names: string[], s?: Status): Skill[] => names.map((n) => ({ n, s }));

/* ---------------------------------- Skills --------------------------------- */
export const SKILL_GROUPS = [
  {
    id: "frontend",
    title: { es: "Frontend", en: "Frontend" } as L,
    items: [
      ...sk(["JavaScript", "TypeScript", "React", "Next.js"], "prod"),
      ...sk(["HTML5", "CSS3", "Responsive Web Design"]),
    ],
  },
  {
    id: "backend",
    title: { es: "Backend", en: "Backend" } as L,
    note: {
      es: "Mis preferidos: TypeScript, Node.js y NestJS. Java y Spring los he usado, pero no son mi especialidad.",
      en: "My preferred stack is TypeScript, Node.js and NestJS. I have worked with Java and Spring, but they are not my main focus.",
    } as L,
    items: [
      ...sk(["Node.js", "NestJS"], "prod"),
      ...sk(["REST APIs", "GraphQL"]),
      ...sk(["Java", "Spring Framework"], "worked"),
    ],
  },
  {
    id: "data",
    title: { es: "Datos y mensajería", en: "Databases & messaging" } as L,
    items: sk([
      "PostgreSQL", "SQL", "NoSQL", "Redis", "RabbitMQ", "Database design",
      "Caching strategies", "Asynchronous processing", "Message-driven architectures",
    ]),
  },
  {
    id: "ai-assisted",
    title: { es: "Desarrollo asistido por IA", en: "AI-assisted engineering" } as L,
    note: {
      es: "Los estoy incorporando a mi flujo de trabajo.",
      en: "I am adding these to my daily workflow.",
    } as L,
    items: sk([
      "GitHub Copilot", "Claude Code", "Spec-Driven Development", "Spec Kit",
      "AI-assisted coding", "AI agents", "Prompt engineering",
      "AI-assisted code reviews", "Automated testing with AI",
    ]),
  },
];

export const CLOUD_GROUPS = [
  {
    id: "cloud",
    title: { es: "Nube e infraestructura", en: "Cloud & infrastructure" } as L,
    note: {
      es: "Tengo experiencia en producción con Azure. Uso AWS en proyectos personales.",
      en: "I have production experience with Azure. I use AWS in personal projects.",
    } as L,
    items: [
      ...sk(["Microsoft Azure"], "prod"),
      ...sk(["Amazon Web Services (AWS)"], "personal"),
      ...sk(["Docker", "Kubernetes", "Tomcat"]),
    ],
  },
  {
    id: "devops",
    title: { es: "DevOps y CI/CD", en: "DevOps & CI/CD" } as L,
    items: sk([
      "Git", "GitHub", "GitLab", "GitHub Actions", "GitLab CI/CD", "Docker",
      "Kubernetes", "Terraform", "Automated testing", "Deployment pipelines",
      "Infrastructure as Code",
    ]),
  },
  {
    id: "aws",
    title: { es: "AWS: lo que estoy practicando", en: "AWS: what I am practicing" } as L,
    note: {
      es: "Son tecnologías que estudio y practico. No las presento como experiencia en producción.",
      en: "These are services I study and practice. I do not claim production experience with them.",
    } as L,
    items: sk([
      "AWS Lambda", "AWS Step Functions", "Amazon DynamoDB", "Amazon Bedrock",
      "Amazon API Gateway", "AWS IAM", "Amazon Cognito", "Amazon EventBridge",
      "Amazon SQS", "Amazon SES", "AWS AppSync", "Amazon ECS", "Amazon EKS",
      "AWS CloudWatch",
    ], "learning"),
  },
];

export const AI_GROUPS = [
  { title: { es: "Frameworks de agentes", en: "Agent frameworks" } as L, items: ["LangGraph", "Strands Agents", "AI SDKs", "Amazon Bedrock"] },
  { title: { es: "Arquitectura de agentes", en: "Agent architecture" } as L, items: ["Agent orchestration", "Tool calling", "Multi-step workflows", "State management", "Context management", "Agent memory", "Human-in-the-loop"] },
  { title: { es: "Ejecución segura", en: "Execution & safety" } as L, items: ["Read-only environments", "Sandboxed workspaces", "Execution budgets", "Timeouts", "Permission boundaries", "Guardrails", "Controlled tool access"] },
  { title: { es: "Evaluación y calidad", en: "Evaluation & quality" } as L, items: ["Golden datasets", "Evaluation pipelines", "Replay testing", "LLM-as-a-judge", "Precision and recall", "False-positive analysis", "Regression testing"] },
  { title: { es: "Observabilidad", en: "Observability" } as L, items: ["Splunk", "VictoriaMetrics", "Structured logging", "Metrics", "Distributed tracing", "Alerting", "Production troubleshooting"] },
  { title: { es: "Infraestructura", en: "Infrastructure" } as L, items: ["Terraform", "AWS IAM", "Infrastructure as Code", "GitLab CI/CD", "Deployment automation"] },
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
  kind: "professional" | "personal";
  status?: "done" | "planned";
  description?: L;
  problem?: L;
  responsibilities?: L;
  technologies?: string[];
  architecture?: L;
  challenges?: L;
  decisions?: L;
  results?: L;
  /** Flujo del diagrama de arquitectura (de izquierda a derecha). */
  diagram?: string[];
  repo?: string;
  readme?: string;
}

// Solo nombres de referencia. No se publican detalles confidenciales.
export const PROFESSIONAL_PROJECTS: Project[] = [
  { name: "Workey", kind: "professional" },
  { name: "MyWorkTime", kind: "professional" },
  { name: "MyRewards", kind: "professional" },
  { name: "MyOperations", kind: "professional" },
];

// Proyectos objetivo: NO están terminados.
export const PLANNED_PROJECTS: Project[] = [
  {
    name: "AI Agent Orchestration", kind: "personal", status: "planned",
    diagram: ["User", "Agent", "Tools", "LLM", "Memory"],
    description: { es: "Un agente de IA con herramientas y flujos de varios pasos.", en: "An AI agent with tools and multi-step workflows." },
    technologies: ["TypeScript", "Node.js", "LangGraph / Strands Agents"],
  },
  {
    name: "Serverless AWS Application", kind: "personal", status: "planned",
    diagram: ["Client", "API Gateway", "Lambda", "Step Functions", "DynamoDB"],
    description: { es: "Un backend serverless con flujos orquestados.", en: "A serverless backend with orchestrated workflows." },
    technologies: ["AWS Lambda", "API Gateway", "DynamoDB", "Step Functions"],
  },
  {
    name: "AI Agent Evaluation Platform", kind: "personal", status: "planned",
    diagram: ["Golden set", "Replay", "Agent", "LLM judge", "Report"],
    description: { es: "Un sistema pequeño para evaluar agentes con casos de prueba y reportes.", en: "A small system to evaluate agents with test cases and reports." },
    technologies: ["Golden datasets", "Replay testing", "Precision / recall"],
  },
  {
    name: "Full Stack Application", kind: "personal", status: "planned",
    diagram: ["Next.js", "NestJS API", "Redis", "PostgreSQL", "CI/CD"],
    description: { es: "Una aplicación estilo producción, de punta a punta.", en: "A production-style application, end to end." },
    technologies: ["Next.js", "NestJS", "PostgreSQL", "Redis", "Docker", "CI/CD"],
  },
  {
    name: "Observability Dashboard", kind: "personal", status: "planned",
    diagram: ["Service", "Logs", "Metrics", "Dashboard", "Alerts"],
    description: { es: "Un ejemplo de monitoreo con logs, métricas y alertas.", en: "A monitoring example with logs, metrics and alerts." },
    technologies: ["Structured logs", "Metrics", "Alerts"],
  },
];

export const LEADERSHIP: L[] = [
  { es: "Decisiones técnicas", en: "Technical decision-making" },
  { es: "Coordinación de equipo", en: "Team coordination" },
  { es: "Priorización de tareas", en: "Task prioritization" },
  { es: "Revisiones de código", en: "Code reviews" },
  { es: "Discusiones de arquitectura", en: "Architecture discussions" },
  { es: "Resolución de problemas", en: "Problem solving" },
  { es: "Documentación técnica", en: "Technical documentation" },
  { es: "Colaboración ágil", en: "Agile collaboration" },
  { es: "Requisitos cambiantes", en: "Working with changing requirements" },
  { es: "Comunicación con stakeholders", en: "Communication with stakeholders" },
  { es: "Mentoría y conocimiento compartido", en: "Mentoring and knowledge sharing" },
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
    nav: { about: "Sobre mí", skills: "Habilidades", experience: "Experiencia", projects: "Proyectos", ai: "IA", leadership: "Liderazgo", contact: "Contacto" },
    skip: "Saltar al contenido",
    hello: "Hola, soy",
    role: "Senior Full Stack Software Engineer · Technical Lead",
    tagline: "Diseño y construyo aplicaciones web con TypeScript, React, Next.js y NestJS. Hoy lidero equipos técnicos y estoy sumando desarrollo asistido por IA y sistemas en la nube.",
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
    legend: { prod: "En producción", personal: "Proyectos personales", learning: "Estudiando / practicando", worked: "He trabajado con ella" },
    legendTitle: "Leyenda",
    cloudTitle: "Nube y DevOps",
    aiTitle: "Ingeniería de IA y sistemas con agentes",
    aiNote: "Estos temas los estoy estudiando y practicando. No son experiencia en producción.",
    experienceTitle: "Experiencia y proyectos",
    present: "Presente",
    roles: roleWord.es,
    profProjects: "Proyectos profesionales (Softtek)",
    profNote: "Solo menciono los nombres como referencia. No publico detalles confidenciales, código, clientes ni arquitectura interna.",
    plannedTitle: "Proyectos personales en desarrollo",
    plannedNote: "Estos proyectos están planeados. Todavía no están terminados.",
    planned: "Planeado",
    archLabel: "Arquitectura planeada",
    illustration: "Ilustración",
    professional: "Profesional",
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
    nav: { about: "About", skills: "Skills", experience: "Experience", projects: "Projects", ai: "AI", leadership: "Leadership", contact: "Contact" },
    skip: "Skip to content",
    hello: "Hi, I'm",
    role: "Senior Full Stack Software Engineer · Technical Lead",
    tagline: "I design and build web applications with TypeScript, React, Next.js and NestJS. I lead technical work today, and I am adding AI-assisted development and cloud systems to my skills.",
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
    legend: { prod: "Used in production", personal: "Personal projects", learning: "Studying / practicing", worked: "Have worked with it" },
    legendTitle: "Legend",
    cloudTitle: "Cloud & DevOps",
    aiTitle: "AI Engineering & Agentic Systems",
    aiNote: "I am studying and practicing these topics. They are not production experience.",
    experienceTitle: "Experience & projects",
    present: "Present",
    roles: roleWord.en,
    profProjects: "Professional projects (Softtek)",
    profNote: "I only list the names as references. I do not publish confidential details, source code, client names or internal architecture.",
    plannedTitle: "Personal projects in progress",
    plannedNote: "These projects are planned. They are not finished yet.",
    planned: "Planned",
    archLabel: "Planned architecture",
    illustration: "Illustration",
    professional: "Professional",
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
