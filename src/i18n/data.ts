// Todo el contenido editable del portafolio vive en este archivo.
// Regla: no se inventan experiencias, métricas ni certificaciones.

export const SITE = {
  url: "https://pacoacosta.dev",
  name: "Paco Acosta",
  fullName: "Francisco Nakú Acosta Zárate",
  email: "fconakuaz@gmail.com",
  linkedin:
    "https://www.linkedin.com/in/francisco-nak%C3%BA-acosta-z%C3%A1rate-a2693681/",
  github: "https://github.com/fconakuaz",
  /** PDF generados con `pnpm cv` (scripts/cv.mjs). */
  cv: { es: "/cv/Francisco-Acosta-CV.pdf", en: "/cv/Francisco-Acosta-Resume.pdf" },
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
    items: ["JavaScript", "TypeScript", "React", "Next.js", "Redux", "Zustand", "Vue.js", "Angular", "Tailwind CSS", "HTML5", "CSS3", "Responsive Web Design"],
  },
  {
    id: "backend", icon: "server",
    title: { es: "Backend", en: "Backend" },
    blurb: { es: "Mi stack preferido: TypeScript, Node.js y NestJS.", en: "My preferred stack: TypeScript, Node.js and NestJS." },
    items: ["Node.js", "NestJS", "Express", "REST APIs", "GraphQL", "Java", "Spring Boot"],
  },
  {
    id: "mobile", icon: "smartphone",
    title: { es: "Desarrollo móvil", en: "Mobile development" },
    items: ["Android", "React Native", "Flutter"],
  },
  {
    id: "data", icon: "database",
    title: { es: "Datos y mensajería", en: "Databases & messaging" },
    items: ["PostgreSQL", "MongoDB", "SQL Server", "MySQL", "Oracle Database", "Redis", "RabbitMQ", "Database design", "Caching strategies", "Message-driven architectures"],
  },
  {
    id: "cloud", icon: "cloud",
    title: { es: "Nube", en: "Cloud" },
    items: ["Microsoft Azure", "Amazon Web Services", "AWS Lambda", "API Gateway", "DynamoDB", "Amazon ECS", "Amazon EKS", "Amazon Bedrock"],
  },
  {
    id: "devops", icon: "git-branch",
    title: { es: "DevOps y CI/CD", en: "DevOps & CI/CD" },
    items: ["Git", "GitHub", "GitLab", "GitHub Actions", "GitLab CI/CD", "Docker", "Kubernetes", "Terraform", "Deployment pipelines", "Infrastructure as Code"],
  },
  {
    id: "testing", icon: "flask-conical",
    title: { es: "Pruebas y QA", en: "Testing & QA" },
    blurb: { es: "Cultura de pruebas: unitarias, end-to-end y regresión visual.", en: "Strong testing culture: unit, end-to-end and visual regression." },
    items: ["Jest", "Playwright", "Storybook", "Unit testing", "End-to-end testing", "Visual regression testing"],
  },
  {
    id: "ai-assisted", icon: "sparkles",
    title: { es: "Desarrollo asistido por IA", en: "AI-assisted engineering" },
    items: ["GitHub Copilot", "Claude Code", "Spec-Driven Development", "Spec Kit", "AI agents", "Prompt engineering", "AI-assisted code reviews", "Automated testing with AI"],
  },
];

export const CLOUD = {
  platforms: ["Microsoft Azure", "Amazon Web Services", "Google Cloud Platform", "Docker", "Kubernetes", "Tomcat"],
  aws: [
    { n: "Lambda", g: "compute" }, { n: "ECS", g: "compute" }, { n: "EKS", g: "compute" },
    { n: "API Gateway", g: "integration" }, { n: "AppSync", g: "integration" }, { n: "EventBridge", g: "integration" },
    { n: "Step Functions", g: "integration" }, { n: "SQS", g: "integration" }, { n: "SES", g: "integration" },
    { n: "DynamoDB", g: "data" }, { n: "Bedrock", g: "ai" },
    { n: "IAM", g: "security" }, { n: "Cognito", g: "security" }, { n: "CloudWatch", g: "ops" },
  ],
};

/** Desarrollo móvil: un fragmento de código por tecnología; el teléfono "recarga" al cambiar. */
export interface MobileStack {
  id: string;
  name: string;
  color: string;
  file: string;
  /** Plataformas a las que compila. */
  targets: string[];
  blurb: L;
  code: string[];
  /** Qué pieza de la pantalla construye cada línea (índice de línea → piezas). */
  builds: Record<number, MobilePart[]>;
}
export type MobilePart = "screen" | "bar" | "card" | "rows" | "fab";
export const MOBILE: MobileStack[] = [
  {
    id: "flutter", name: "Flutter", color: "#38bdf8", file: "lib/main.dart", targets: ["iOS", "Android"],
    blurb: { es: "Un solo código en Dart, widgets propios e interfaz idéntica en iOS y Android.", en: "One Dart codebase, its own widgets and the same UI on iOS and Android." },
    code: [
      "class HomeScreen extends StatelessWidget {",
      "  @override",
      "  Widget build(BuildContext context) {",
      "    return Scaffold(",
      "      appBar: AppBar(title: Text('Home')),",
      "      body: ListView(children: items),",
      "      floatingActionButton: AddButton(),",
      "    );",
      "  }",
      "}",
    ],
    builds: { 3: ["screen"], 4: ["bar"], 5: ["card", "rows"], 6: ["fab"] },
  },
  {
    id: "react-native", name: "React Native", color: "#61dafb", file: "App.tsx", targets: ["iOS", "Android"],
    blurb: { es: "React y TypeScript con componentes nativos: el mismo modelo mental que en la web.", en: "React and TypeScript with native components: the same mental model as on the web." },
    code: [
      "export default function App() {",
      "  return (",
      "    <SafeAreaView style={styles.screen}>",
      "      <Header title=\"Home\" />",
      "      <FlatList data={items} renderItem={Row} />",
      "      <Fab onPress={addItem} />",
      "    </SafeAreaView>",
      "  );",
      "}",
    ],
    builds: { 2: ["screen"], 3: ["bar"], 4: ["card", "rows"], 5: ["fab"] },
  },
  {
    id: "android", name: "Android", color: "#a3e635", file: "MainActivity.java", targets: ["Android"],
    blurb: { es: "Apps nativas con el SDK de Android: actividades, layouts y listas.", en: "Native apps with the Android SDK: activities, layouts and lists." },
    code: [
      "public class MainActivity extends AppCompatActivity {",
      "  @Override",
      "  protected void onCreate(Bundle state) {",
      "    super.onCreate(state);",
      "    setContentView(R.layout.activity_main);",
      "    RecyclerView list = findViewById(R.id.list);",
      "    list.setAdapter(new ItemAdapter(items));",
      "  }",
      "}",
    ],
    builds: { 4: ["screen", "bar", "fab"], 5: ["card"], 6: ["rows"] },
  },
];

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
  { company: "Consorcio Peredo", role: "web", start: "2020-10", end: "2021-08", place: "Xalapa, Veracruz" },
  { company: "Unikasystems", role: "software", start: "2012-07", end: "2020-10" },
  { company: "Dinamo", role: "software", start: "2010-06", end: "2012-06" },
  { company: "Secretaría de Educación de Veracruz", role: "software", start: "2008-07", end: "2010-06" },
];

/** Plantilla de proyecto: llena solo los campos que quieras publicar. */
export interface Project {
  name: string;
  /** Destacado: ocupa todo el ancho. */
  featured?: boolean;
  /** Sello corto sobre el proyecto (logro, tecnología clave…). */
  badge?: L;
  /** Resalta el sello: logro principal o IA generativa. */
  highlight?: "achievement" | "ai";
  /** Captura real (en /public/projects) o ilustración generada. */
  image?: { src: string; depth?: string; alt: L };
  art?: "time" | "rewards" | "ops";
  description?: L;
  technologies?: string[];
  link?: string;
  repo?: string;
}

// No se publican detalles confidenciales, código, clientes ni arquitectura interna.
export const PROJECTS: Project[] = [
  {
    name: "LOGRA",
    featured: true,
    highlight: "achievement",
    badge: { es: "Logro principal · Pacto Mundial México (ONU)", en: "Main achievement · UN Global Compact Mexico" },
    image: {
      src: "/projects/logra.webp",
      alt: { es: "Sitio de los Premios LOGRA en un navegador", en: "The LOGRA Awards website in a browser" },
    },
    description: {
      es: "Plataforma del Pacto Mundial México de las Naciones Unidas donde las empresas comparten y consultan acciones a favor de los Objetivos de Desarrollo Sostenible (ODS), para ampliar el impacto positivo del sector privado en las personas y la naturaleza.",
      en: "Platform for the UN Global Compact Mexico where companies share and consult actions for the UN Sustainable Development Goals (SDGs), to amplify the positive impact of the private sector on people and nature.",
    },
    technologies: ["React", "Redux", "Node.js", "MongoDB", "Docker"],
  },
  {
    name: "What2Eat",
    featured: true,
    highlight: "ai",
    badge: { es: "IA generativa · Gemini", en: "Generative AI · Gemini" },
    image: {
      src: "/projects/what2eat.webp",
      alt: { es: "Página de inicio de What2Eat", en: "What2Eat landing page" },
    },
    description: {
      es: "App web que planea tus comidas con IA generativa: crea menús automáticos según tus preferencias, restricciones alimenticias y los ingredientes que tienes en casa. Ayuda a decidir qué cocinar, reduce el desperdicio de comida y fomenta una alimentación variada.",
      en: "Web app that plans your meals with generative AI: it creates menus from your preferences, dietary restrictions and the ingredients you have at home. It helps you decide what to cook, reduces food waste and supports a varied diet.",
    },
    technologies: ["Next.js", "NestJS", "TypeScript", "PostgreSQL", "Zustand", "Storybook", "Gemini API"],
    link: "https://what2eat-landing.vercel.app/",
    repo: "https://github.com/fconakuaz/what2eat-dashboard",
  },
  {
    name: "MyRewards",
    image: {
      src: "/projects/myrewards.webp",
      alt: { es: "Tienda interna MyRewards con productos canjeables por puntos", en: "MyRewards internal store with products redeemable for points" },
    },
    badge: { es: "eCommerce interno", en: "Internal eCommerce" },
    description: {
      es: "Tienda interna con Next.js y NestJS sobre SQL Server. Optimicé la arquitectura y las consultas: el catálogo carga un 30% más rápido.",
      en: "Internal store built with Next.js and NestJS on SQL Server. I optimized the architecture and queries: the catalog loads 30% faster.",
    },
    technologies: ["Next.js", "NestJS", "React Query", "SQL Server", "Azure"],
  },
  {
    name: "ONGs · NGOs",
    art: "ops",
    badge: { es: "Sistemas de gestión", en: "Management systems" },
    description: {
      es: "Sistemas de administración y control para varias ONGs con el stack MERN y Docker, que mejoraron su eficiencia operativa y escalabilidad.",
      en: "Management and control systems for several NGOs with the MERN stack and Docker, improving their operational efficiency and scalability.",
    },
    technologies: ["MongoDB", "Express", "React", "Node.js", "Docker"],
  },
  {
    name: "Mesteaza.com",
    badge: { es: "eCommerce", en: "eCommerce" },
    image: {
      src: "/projects/mesteaza.webp",
      alt: { es: "Tienda en línea de Mesteaza", en: "Mesteaza online store" },
    },
    description: {
      es: "Tienda de tisanas con pagos PayPal y Stripe, atención por WhatsApp, respaldos automáticos, protección contra ataques e inventario sincronizado con Facebook e Instagram.",
      en: "Herbal tea store with PayPal and Stripe payments, WhatsApp support, automatic backups, attack protection and inventory synced with Facebook and Instagram.",
    },
    technologies: ["WordPress", "WooCommerce", "Elementor"],
    link: "https://mesteaza.com/",
  },
];

/** Otros productos internos (solo nombres). */
export const OTHER_PROJECTS = ["MyWorkTime", "MyOperations"];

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

/** Tecnologías con las que he trabajado antes (se muestran en una línea discreta). */
export const OTHER_TECH = ["PHP", "Laravel", "Dart", "jQuery", "Bootstrap", "JasperReports", "WooCommerce", "Figma", "Adobe XD", "Scrum"];

export interface Cert {
  name: string;
  issuer: string;
  date: string; // AAAA-MM
  url?: string;
}
export const CERTS: Cert[] = [
  { name: "Claude Academy: Claude Code 101", issuer: "Anthropic", date: "2026-10", url: "https://academy.claude.com/verify/2ee3001aecf896916e8a1fd22ff51dc5" },
  { name: "Generative AI Professional Certification (GAIPC)", issuer: "Certiprof", date: "2025-05", url: "https://www.credly.com/badges/48393d66-fd47-4bda-9186-4961ca779612" },
  { name: "Lifelong Learning", issuer: "Certiprof", date: "2025-05", url: "https://www.credly.com/badges/e9aecb37-f238-4a27-ae13-0cd33d524203" },
  { name: "Python Essentials 1", issuer: "Cisco", date: "2023-06", url: "https://www.credly.com/badges/de2008e5-8aca-4511-9722-ed228a220e8d" },
  { name: "Diseño de interfaz (UI) esencial", issuer: "LinkedIn Learning", date: "2023-06", url: "https://www.linkedin.com/learning/certificates/e9028267afa551e7b94586d630193d4732cf5f228ccb9bbba4d3adaaf68500fc" },
  { name: "Crea un chatbot con Power Virtual Agents de Microsoft", issuer: "LinkedIn Learning", date: "2023-06", url: "https://www.linkedin.com/learning/certificates/e1be7865a78c8dcd9092783f99ea22a44f458d6cc22c56590e6057b6fd214cf8" },
  { name: "Networking Academy Learn-A-Thon 2023", issuer: "Cisco", date: "2023-05", url: "https://www.credly.com/badges/4094215c-714c-47db-b644-9464e58a2c4f" },
];

/** Recomendaciones públicas de LinkedIn (texto original, sin editar). */
export const RECOMMENDATIONS = [
  {
    name: "Alejandro Galaz",
    title: "Staff Engineer / Full Stack Developer",
    company: "HK Consulting Inc.",
    lang: "en",
    highlights: ["one of the best professionals", "key to the success", "someone you can always count on"],
    text: "I had the pleasure of leading Francisco on my team for four years, and I can honestly say he’s one of the best professionals I’ve had the opportunity to work with. His contributions were key to the success of the projects we worked on together during that time. He’s always willing to help and support his teammates, and his positive attitude and dedication make a real difference. Francisco is someone you can always count on, and I’m truly grateful to have had the opportunity to work with him.",
  },
];

const roleWord = {
  es: { web: "Desarrollador web", software: "Desarrollador de Software" },
  en: { web: "Web Developer", software: "Software Developer" },
};

/* ----------------------------------- Textos --------------------------------- */
export const t = {
  es: {
    htmlLang: "es",
    title: "Paco Acosta | Senior Full Stack & AI Engineer · Technical Lead",
    description:
      "Ingeniero de software con 18 años de experiencia. Full stack con TypeScript, React, Next.js, Node.js y NestJS. Technical Lead. Disponible para trabajo remoto internacional.",
    nav: { about: "Sobre mí", skills: "Habilidades", cloud: "Nube", mobile: "Móvil", experience: "Experiencia", projects: "Proyectos", ai: "IA", leadership: "Liderazgo", contact: "Contacto" },
    skip: "Saltar al contenido",
    hello: "Hola, soy",
    role: "Senior Full Stack & AI Software Engineer · Technical Lead",
    tagline: "Diseño y construyo aplicaciones web con TypeScript, React, Next.js y NestJS. Lidero equipos técnicos y desarrollo con IA, agentes y servicios en la nube.",
    availability: "Disponible para trabajo remoto con equipos internacionales (tiempo completo o freelance).",
    location: "Xalapa, Veracruz, México",
    aboutTitle: "Sobre mí",
    aboutLead: "Construyo software confiable y lidero a los equipos que lo entregan.",
    pillars: [
      { icon: "code-xml", title: "Full stack", text: "TypeScript de punta a punta: React y Next.js en el frontend; Node.js y NestJS en el backend." },
      { icon: "users", title: "Liderazgo técnico", text: "Decisiones de arquitectura, revisiones de código y equipos distribuidos." },
      { icon: "sparkles", title: "IA y nube", text: "Desarrollo asistido por IA, agentes y Spec-Driven Development sobre Azure y AWS." },
    ],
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
    skillsText: "Mi stack, organizado por área.",
    otherTech: "También he trabajado con",
    otherProjects: "Otros productos internos en Softtek",
    sourceCode: "Código",
    pipelineKicker: "De git push a producción",
    pipelineDeploying: "desplegando…",
    pipelineDone: "desplegado",
    agentKicker: "Agent loop",
    mobileKicker: "Un código · iOS y Android",
    mobileTitle: "Desarrollo móvil",
    mobileText: "Apps multiplataforma con Flutter y React Native, y apps nativas para Android.",
    mobileReload: "recarga en caliente",
    mobileTargets: "Compila para",
    mobileOnlyAndroid: "Solo Android",
    mobileHint: "Toca “+” para agregar un elemento",
    contactHeadline: "Construyamos algo.",
    adrAccepted: "Aceptada",
    adrDiagram: "La API responde de inmediato; el worker envía el correo y reintenta si falla.",
    reelLead: "Trabajo con",
    reelAll: "Ver las {n} tecnologías",
    skillsKicker: "Mi stack",
    boardLead: "Lidero equipos con…",
    boardLabel: "Prácticas de liderazgo",
    eduKicker: "Formación continua",
    certsFilter: "Filtrar por emisor",
    certsAll: "Todas",
    certsView: "Cambiar vista",
    certsGrid: "Cuadrícula",
    certsList: "Lista",
    statsKicker: "Trayectoria",
    statsTitle: "En cifras.",
    careerTitle: "18 años en una línea de tiempo.",
    careerText: "Mi trayectoria, reproducida como una animación.",
    careerTracks: "Empresas",
    careerParams: "Parámetros",
    careerCompany: "empresa",
    careerRole: "rol",
    careerPeriod: "periodo",
    careerDuration: "duración",
    careerStack: "detalle",
    careerYear: "año",
    careerRestart: "Reiniciar",
    careerPause: "Pausar o reproducir",
    careerSeek: "Haz clic para mover el cabezal",
    visitSite: "Ver sitio",
    orbitKicker: "Proyectos · desliza para recorrerlos",
    orbitTitle: "Del diseño a producción.",
    orbitCore: "PROYECTOS",
    navLabel: "Principal",
    blogTitle: "Blog",
    blogDescription: "Notas de Paco Acosta sobre ingeniería de software, arquitectura, liderazgo técnico, IA y nube.",
    blogEmpty: "Pronto publicaré mis primeros artículos sobre arquitectura, liderazgo técnico e IA.",
    readingTime: "min de lectura",
    backToBlog: "← Volver al blog",
    draft: "Borrador",
    verify: "Verificar",
    testimonialTitle: "Lo que dicen de mí",
    testimonialSource: "Recomendación en LinkedIn",
    themeLabel: "Cambiar tema claro/oscuro",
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
    downloadCv: "Descargar CV",
    contactText: "¿Tienes un proyecto o una oportunidad? Escríbeme por correo o conecta conmigo en LinkedIn.",
    langSwitch: { label: "English", href: "/en/" },
    footer: "Todos los derechos reservados.",
    months: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  },
  en: {
    htmlLang: "en",
    title: "Paco Acosta | Senior Full Stack & AI Engineer · Technical Lead",
    description:
      "Software engineer with 18 years of experience. Full stack with TypeScript, React, Next.js, Node.js and NestJS. Technical Lead. Available for remote work with international teams.",
    nav: { about: "About", skills: "Skills", cloud: "Cloud", mobile: "Mobile", experience: "Experience", projects: "Projects", ai: "AI", leadership: "Leadership", contact: "Contact" },
    skip: "Skip to content",
    hello: "Hi, I'm",
    role: "Senior Full Stack & AI Software Engineer · Technical Lead",
    tagline: "I design and build web applications with TypeScript, React, Next.js and NestJS. I lead technical teams and build with AI, agents and cloud services.",
    availability: "Available for remote work with international teams (full-time or freelance).",
    location: "Xalapa, Veracruz, Mexico",
    aboutTitle: "About me",
    aboutLead: "I build reliable software and lead the teams that ship it.",
    pillars: [
      { icon: "code-xml", title: "Full stack", text: "TypeScript end to end: React and Next.js on the frontend; Node.js and NestJS on the backend." },
      { icon: "users", title: "Technical leadership", text: "Architecture decisions, code reviews and distributed teams." },
      { icon: "sparkles", title: "AI & cloud", text: "AI-assisted development, agents and Spec-Driven Development on Azure and AWS." },
    ],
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
    skillsText: "My stack, organized by area.",
    otherTech: "I have also worked with",
    otherProjects: "Other internal products at Softtek",
    sourceCode: "Source code",
    pipelineKicker: "From git push to production",
    pipelineDeploying: "deploying…",
    pipelineDone: "deployed",
    agentKicker: "Agent loop",
    mobileKicker: "One codebase · iOS & Android",
    mobileTitle: "Mobile development",
    mobileText: "Cross-platform apps with Flutter and React Native, and native Android apps.",
    mobileReload: "hot reload",
    mobileTargets: "Builds for",
    mobileOnlyAndroid: "Android only",
    mobileHint: "Tap “+” to add an item",
    contactHeadline: "Let's build something.",
    adrAccepted: "Accepted",
    adrDiagram: "The API responds right away; the worker sends the email and retries on failure.",
    reelLead: "I work with",
    reelAll: "See all {n} technologies",
    skillsKicker: "My stack",
    boardLead: "I lead teams through…",
    boardLabel: "Leadership practices",
    eduKicker: "Always learning",
    certsFilter: "Filter by issuer",
    certsAll: "All",
    certsView: "Change view",
    certsGrid: "Grid",
    certsList: "List",
    statsKicker: "Career",
    statsTitle: "By the numbers.",
    careerTitle: "18 years on a timeline.",
    careerText: "My career, played back like an animation.",
    careerTracks: "Companies",
    careerParams: "Parameters",
    careerCompany: "company",
    careerRole: "role",
    careerPeriod: "period",
    careerDuration: "duration",
    careerStack: "details",
    careerYear: "year",
    careerRestart: "Restart",
    careerPause: "Pause or play",
    careerSeek: "Click to move the playhead",
    visitSite: "Visit site",
    orbitKicker: "Projects · scroll to explore",
    orbitTitle: "From design to production.",
    orbitCore: "PROJECTS",
    navLabel: "Main",
    blogTitle: "Blog",
    blogDescription: "Notes by Paco Acosta on software engineering, architecture, technical leadership, AI and cloud.",
    blogEmpty: "My first articles on architecture, technical leadership and AI are coming soon.",
    readingTime: "min read",
    backToBlog: "← Back to the blog",
    draft: "Draft",
    verify: "Verify",
    testimonialTitle: "What people say",
    testimonialSource: "LinkedIn recommendation",
    themeLabel: "Toggle light/dark theme",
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
    downloadCv: "Download resume",
    contactText: "Have a project or an opportunity? Email me or connect on LinkedIn.",
    langSwitch: { label: "Español", href: "/es/" },
    footer: "All rights reserved.",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
} as const;
