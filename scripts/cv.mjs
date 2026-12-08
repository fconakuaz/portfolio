// Genera los PDF de Resume (EN) y CV (ES) en public/cv/ con Chrome headless.
// Uso: pnpm cv   (requiere Google Chrome; define CHROME_PATH si no está en la ruta de macOS)
// El contenido sale de src/i18n/data.ts; los textos de cada puesto viven aquí.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { CERTS, EDUCATION, JOBS, SITE, SKILL_GROUPS } from "../src/i18n/data.ts";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "public", "cv");
const FONT = pathToFileURL(join(ROOT, "node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2")).href;
const FONT_EXT = pathToFileURL(join(ROOT, "node_modules/@fontsource-variable/onest/files/onest-latin-ext-wght-normal.woff2")).href;
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!existsSync(CHROME)) throw new Error("No encuentro Chrome. Define CHROME_PATH.");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
};
const fmt = (ym, lang) => {
  const [y, m] = ym.split("-").map(Number);
  const mo = MONTHS[lang][m - 1];
  return `${lang === "es" ? mo[0].toUpperCase() + mo.slice(1) : mo} ${y}`;
};
const period = (j, lang) => `${fmt(j.start, lang)} – ${j.end ? fmt(j.end, lang) : lang === "es" ? "Presente" : "Present"}`;

const GROUP_TITLES = {
  en: { frontend: "Frontend", backend: "Backend", mobile: "Mobile", data: "Data & messaging", cloud: "Cloud", devops: "DevOps & CI/CD", testing: "Testing & QA", "ai-assisted": "AI-assisted engineering" },
  es: { frontend: "Frontend", backend: "Backend", mobile: "Móvil", data: "Datos y mensajería", cloud: "Nube", devops: "DevOps y CI/CD", testing: "Pruebas y QA", "ai-assisted": "Desarrollo asistido por IA" },
};
const DOT = { frontend: "#38bdf8", backend: "#fbbf24", mobile: "#fb923c", data: "#34d399", cloud: "#22d3ee", devops: "#a78bfa", testing: "#fb7185", "ai-assisted": "#f472b6" };

const TEXT = {
  en: {
    file: "Francisco-Acosta-Resume.pdf",
    docTitle: "Francisco Nakú Acosta Zárate — Resume",
    headline: "Senior Full Stack & AI Software Engineer · Technical Lead",
    location: "Xalapa, Veracruz, Mexico",
    avail: "Open to remote work with international teams",
    summaryH: "Summary",
    summary:
      "Software engineer with 18 years of experience designing, building and improving software. Strongest in full-stack TypeScript with React, Next.js, Node.js and NestJS, on Azure and AWS. Technical Lead for distributed teams: architecture decisions, code reviews and delivery. I also build with AI-assisted development, agents and Spec-Driven Development.",
    skillsH: "Technical skills",
    expH: "Professional experience",
    earlierH: "Earlier experience",
    projH: "Selected projects",
    eduH: "Education",
    certH: "Certifications",
    achH: "Key achievements",
    featTag: "Proudest achievement",
    feat: { n: "LOGRA · UN Global Compact Mexico", t: "Developed the platform where companies share and consult actions for the UN Sustainable Development Goals, helping amplify the private sector's positive impact on people and nature.", s: "React, Redux, Node.js, MongoDB, Docker" },
    ach: [
      "Made the MyRewards internal store 30% faster by optimizing its architecture and database queries.",
      "Improved the operational efficiency and scalability of several NGOs with management systems built on the MERN stack and Docker.",
      "Earned a Master's degree in Networks and Integrated Systems (LANIA) and keep certifying in AI: Generative AI (2025) and Claude Code (2026).",
    ],
    langH: "Languages",
    langs: [["Spanish", "Native"], ["English", "B2 (upper intermediate)"]],
    roles: {
      softtek: "Software Engineer / Technical Lead",
      gestino: "Full Stack Java Developer",
      web: "Web Developer",
      software: "Software Developer",
    },
    bullets: {
      Softtek: [
        "Lead technical decisions, architecture discussions and code reviews for a distributed team.",
        "Coordinate the team and prioritize work to keep delivery on track as requirements change.",
        "Build full-stack applications with TypeScript, React, Next.js, Node.js and NestJS, with CI/CD pipelines on Azure and AWS.",
        "Apply AI-assisted engineering, agent workflows and Spec-Driven Development to everyday delivery.",
      ],
      Gestino: ["Stack: Spring, Hibernate, Node.js, JasperReports, Bootstrap, jQuery."],
    },
    stack: "Stack",
    projects: [
      { n: "What2Eat", tag: "Generative AI", t: "Web app that plans meals with Gemini from preferences, dietary restrictions and ingredients at home.", s: "Next.js, NestJS, TypeScript, PostgreSQL", link: "https://what2eat-landing.vercel.app/" },
      { n: "Mesteaza.com", tag: "eCommerce", t: "Herbal tea store with PayPal and Stripe payments, WhatsApp support, automatic backups, attack protection and inventory synced with Facebook and Instagram.", s: "WordPress, WooCommerce, Elementor", link: "https://mesteaza.com/" },
    ],
    eduNote: (e) => e.en,
    certNote: "Verify at",
    certs: ["Claude Academy: Claude Code 101", "Generative AI Professional Certification (GAIPC)", "Python Essentials 1"],
    portfolio: "Portfolio",
  },
  es: {
    file: "Francisco-Acosta-CV.pdf",
    docTitle: "Francisco Nakú Acosta Zárate — Currículum",
    headline: "Senior Full Stack & AI Software Engineer · Technical Lead",
    location: "Xalapa, Veracruz, México",
    avail: "Disponible para trabajo remoto con equipos internacionales",
    summaryH: "Perfil profesional",
    summary:
      "Ingeniero de software con 18 años de experiencia diseñando, desarrollando y mejorando software. Mi base más fuerte es TypeScript full stack con React, Next.js, Node.js y NestJS, sobre Azure y AWS. Technical Lead de equipos distribuidos: decisiones de arquitectura, revisiones de código y entrega. También desarrollo con IA, agentes y Spec-Driven Development.",
    skillsH: "Habilidades técnicas",
    expH: "Experiencia profesional",
    earlierH: "Experiencia anterior",
    projH: "Proyectos destacados",
    eduH: "Formación académica",
    certH: "Certificaciones",
    achH: "Logros clave",
    featTag: "Mi mayor logro",
    feat: { n: "LOGRA · Pacto Mundial México (ONU)", t: "Desarrollé la plataforma donde las empresas comparten y consultan acciones a favor de los Objetivos de Desarrollo Sostenible de la ONU, ampliando el impacto positivo del sector privado en las personas y la naturaleza.", s: "React, Redux, Node.js, MongoDB, Docker" },
    ach: [
      "Aceleré un 30% la carga de la tienda interna MyRewards al optimizar su arquitectura y sus consultas.",
      "Mejoré la eficiencia operativa y la escalabilidad de varias ONGs con sistemas de gestión en MERN y Docker.",
      "Obtuve la maestría en Redes y Sistemas Integrados (LANIA) y sigo certificándome en IA: IA Generativa (2025) y Claude Code (2026).",
    ],
    langH: "Idiomas",
    langs: [["Español", "Nativo"], ["Inglés", "B2 (intermedio alto)"]],
    roles: {
      softtek: "Software Engineer / Technical Lead",
      gestino: "Full Stack Java Developer",
      web: "Desarrollador web",
      software: "Desarrollador de software",
    },
    bullets: {
      Softtek: [
        "Lidero decisiones técnicas, discusiones de arquitectura y revisiones de código de un equipo distribuido.",
        "Coordino al equipo y priorizo tareas para sostener la entrega ante requisitos cambiantes.",
        "Construyo aplicaciones full stack con TypeScript, React, Next.js, Node.js y NestJS, con pipelines de CI/CD en Azure y AWS.",
        "Aplico desarrollo asistido por IA, flujos con agentes y Spec-Driven Development en el trabajo diario.",
      ],
      Gestino: ["Stack: Spring, Hibernate, Node.js, JasperReports, Bootstrap, jQuery."],
    },
    stack: "Stack",
    projects: [
      { n: "What2Eat", tag: "IA generativa", t: "App web que planea comidas con Gemini según preferencias, restricciones alimenticias e ingredientes en casa.", s: "Next.js, NestJS, TypeScript, PostgreSQL", link: "https://what2eat-landing.vercel.app/" },
      { n: "Mesteaza.com", tag: "eCommerce", t: "Tienda de tisanas con pagos PayPal y Stripe, atención por WhatsApp, respaldos automáticos, protección contra ataques e inventario sincronizado con Facebook e Instagram.", s: "WordPress, WooCommerce, Elementor", link: "https://mesteaza.com/" },
    ],
    eduNote: (e) => e.es,
    certs: ["Claude Academy: Claude Code 101", "Generative AI Professional Certification (GAIPC)", "Python Essentials 1"],
    portfolio: "Portafolio",
  },
};

// Anillos de color como en el instrumento de Habilidades del sitio: detalle decorativo del encabezado.
const rings = () => {
  const cols = Object.values(DOT);
  const polar = (r, d) => [150 + r * Math.cos(((d - 90) * Math.PI) / 180), 150 + r * Math.sin(((d - 90) * Math.PI) / 180)];
  const arc = (r, a, b) => {
    const [x1, y1] = polar(r, a), [x2, y2] = polar(r, b);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const step = 360 / cols.length;
  const arcs = cols.map((c, i) => `<path d="${arc(128, i * step + 3, (i + 1) * step - 3)}" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`).join("");
  return `<svg class="rings" viewBox="0 0 300 300" aria-hidden="true">${arcs}<circle cx="150" cy="150" r="104" fill="none" stroke="#fff" stroke-opacity=".12"/><circle cx="150" cy="150" r="78" fill="none" stroke="#fff" stroke-opacity=".08"/></svg>`;
};

function build(lang) {
  const T = TEXT[lang];
  const roleOf = (j) => (typeof j.role === "object" ? j.role[lang] : T.roles[j.role]);
  const mail = SITE.email;

  const skills = SKILL_GROUPS.map(
    (g) => `<div class="sk"><span class="sk-t"><i style="background:${DOT[g.id]}"></i>${esc(GROUP_TITLES[lang][g.id])}</span><span class="sk-i">${g.items.map(esc).join(" · ")}</span></div>`,
  ).join("");

  const jobHtml = (j) => {
    const bullets = T.bullets[j.company];
    return `<article class="job">
      <div class="row"><h3>${esc(roleOf(j))}</h3><span class="when">${esc(period(j, lang))}</span></div>
      <p class="co">${esc(j.company)}${j.place ? ` · ${esc(j.place)}` : ""}</p>
      ${bullets ? `<ul>${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
    </article>`;
  };
  const main = JOBS.slice(0, 1);
  const early = JOBS.slice(1);

  const projects = T.projects
    .map(
      (p) => `<article class="proj"><div class="row"><h3>${esc(p.n)}<em>${esc(p.tag)}</em></h3>${p.link ? `<a class="when" href="${p.link}">${esc(host(p.link))}</a>` : ""}</div>
      <p>${esc(p.t)}</p><p class="stk">${esc(p.s)}</p></article>`,
    )
    .join("");

  const achievements = `<div class="feat"><span class="badge">${esc(T.featTag)}</span><h3>${esc(T.feat.n)}</h3><p>${esc(T.feat.t)}</p><p class="stk">${esc(T.feat.s)}</p></div>
    <ul class="ach">${T.ach.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`;

  const edu = EDUCATION.map((e) => `<li><b>${esc(T.eduNote(e))}</b><span>${esc(e.school)}</span></li>`).join("");
  const certs = T.certs
    .map((name) => CERTS.find((c) => c.name === name))
    .map((c) => `<li><b>${esc(c.name)}</b><span>${esc(c.issuer)} · ${esc(fmt(c.date, lang))}</span></li>`)
    .join("");

  const langs = T.langs.map(([n, l]) => `<span class="lg"><b>${esc(n)}</b> · ${esc(l)}</span>`).join("");

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(T.docTitle)}</title>
<meta name="author" content="${esc(SITE.fullName)}">
<style>
@font-face{font-family:Onest;src:url("${FONT_EXT}") format("woff2");font-weight:100 900;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Onest;src:url("${FONT}") format("woff2");font-weight:100 900;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@page{size:Letter;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:400 9.2pt/1.45 Onest,Helvetica,Arial,sans-serif;color:#1f2937;background:#fff}
a{color:inherit;text-decoration:none}
.page{width:8.5in;height:11in;position:relative;overflow:hidden;page-break-after:always;padding:0 .62in .5in}
.page:last-child{page-break-after:auto}
/* Encabezado */
.hero{margin:0 -.62in;padding:.5in .62in .36in;background:#0b1020;color:#fff;position:relative;overflow:hidden}
.hero:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#38bdf8,#fbbf24,#34d399,#a78bfa,#fb7185,#f472b6)}
.rings{position:absolute;right:-.45in;top:-.6in;width:2.7in;height:2.7in;opacity:.9}
.hero h1{font-size:27pt;line-height:1.05;font-weight:750;letter-spacing:-.02em;position:relative}
.hero .hl{margin-top:.08in;font-size:10.5pt;font-weight:500;color:#fde68a;letter-spacing:.01em;position:relative}
.contact{margin-top:.2in;max-width:5.5in;display:flex;flex-wrap:wrap;gap:.04in .26in;font-size:8.6pt;color:#cbd5e1;position:relative}
.contact b{font-weight:600;color:#fff}
.avail{margin-top:.07in;font-size:8.2pt;color:#94a3b8;position:relative}
/* Secciones */
section{margin-top:.27in}
h2{font-size:8.4pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#0b1020;display:flex;align-items:center;gap:.1in;margin-bottom:.09in}
h2:before{content:"";width:.22in;height:3px;border-radius:2px;background:#f59e0b}
h2:after{content:"";flex:1;height:1px;background:#e5e7eb}
.sum{font-size:9.6pt;color:#334155;max-width:6.9in}
.sk{display:grid;grid-template-columns:1.8in 1fr;gap:.12in;padding:.032in 0;border-bottom:1px dashed #e5e7eb}
.sk:last-child{border-bottom:0}
.sk-t{font-weight:650;color:#0b1020;font-size:8.8pt}
.sk-t i{display:inline-block;width:.075in;height:.075in;border-radius:50%;margin-right:.07in;vertical-align:.01in}
.sk-i{color:#475569;font-size:8.6pt}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:.2in}
h3{font-size:10.2pt;font-weight:650;color:#0b1020}
h3 em{font-style:normal;font-weight:500;font-size:8.2pt;color:#b45309;margin-left:.1in}
.when{font-size:8.6pt;font-weight:500;color:#64748b;white-space:nowrap}
.co{font-size:9.2pt;font-weight:600;color:#b45309;margin-bottom:.04in}
.job{margin-bottom:.15in}
ul{list-style:none}
.job li{position:relative;padding-left:.16in;margin-top:.03in;color:#334155}
.job li:before{content:"";position:absolute;left:.015in;top:.07in;width:.055in;height:.055in;border-radius:50%;background:#f59e0b}
.early .job{margin-bottom:.07in;padding-left:.12in;border-left:2px solid #fde68a}
.early h3{font-size:9.4pt}
.early .co{margin:0}
.proj{margin-bottom:.12in;break-inside:avoid}
.proj p{color:#334155}
.proj .stk{font-size:8.4pt;color:#64748b;font-weight:500;margin-top:.01in}
.two{display:grid;grid-template-columns:1fr 1fr;gap:.3in}
.two li{margin-bottom:.07in}
.two li b{display:block;font-weight:650;color:#0b1020;font-size:9pt}
.two li span{color:#64748b;font-size:8.6pt}
.langs{display:flex;gap:.5in}.lg{color:#64748b;font-size:8.8pt}.lg b{font-weight:650;color:#0b1020;font-size:9pt}
.feat{position:relative;padding:.12in .16in .12in .2in;border-radius:6px;background:linear-gradient(100deg,#fffbeb,#fff);border:1px solid #fde68a;border-left:4px solid #f59e0b;margin-bottom:.08in}
.feat h3{font-size:10.6pt;margin-top:.02in}
.feat p{color:#334155;margin-top:.02in}
.feat .stk{font-size:8.4pt;color:#64748b;font-weight:500}
.badge{display:inline-block;font-size:7.2pt;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#92400e;background:#fde68a;border-radius:99px;padding:.01in .09in}
.ach li{position:relative;padding-left:.16in;margin-top:.03in;color:#334155}
.ach li:before{content:"";position:absolute;left:.015in;top:.07in;width:.055in;height:.055in;border-radius:50%;background:#f59e0b}
.foot{position:absolute;left:.62in;right:.62in;bottom:.32in;display:flex;justify-content:space-between;font-size:7.8pt;color:#94a3b8;border-top:1px solid #e5e7eb;padding-top:.07in}
.top2{padding-top:.5in}
</style></head><body>
<div class="page">
  <header class="hero">${rings()}
    <h1>${esc(SITE.fullName)}</h1>
    <p class="hl">${esc(T.headline)}</p>
    <div class="contact">
      <span><b>${esc(mail)}</b></span>
      <a href="${SITE.url}">${esc(host(SITE.url))}</a>
      <a href="${SITE.linkedin}">linkedin.com/in/francisco-nakú-acosta-zárate</a>
      <a href="${SITE.github}">${esc(host(SITE.github))}</a>
      <span>${esc(T.location)}</span>
    </div>
    <p class="avail">${esc(T.avail)}</p>
  </header>
  <section><h2>${esc(T.summaryH)}</h2><p class="sum">${esc(T.summary)}</p></section>
  <section><h2>${esc(T.achH)}</h2>${achievements}</section>
  <section><h2>${esc(T.skillsH)}</h2>${skills}</section>
  <div class="foot"><span>${esc(SITE.fullName)}</span><span>1 / 2</span></div>
</div>
<div class="page top2">
  <section style="margin-top:0"><h2>${esc(T.expH)}</h2>${main.map(jobHtml).join("")}<div class="early">${early.map(jobHtml).join("")}</div></section>
  <section><h2>${esc(T.projH)}</h2>${projects}</section>
  <section><h2>${esc(T.eduH)} · ${esc(T.certH)}</h2><div class="two"><ul>${edu}</ul><ul>${certs}</ul></div></section>
  <section><h2>${esc(T.langH)}</h2><div class="langs">${langs}</div></section>
  <div class="foot"><span>${esc(T.portfolio)}: ${esc(host(SITE.url))}</span><span>2 / 2</span></div>
</div>
</body></html>`;
}

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "cv-"));
for (const lang of ["en", "es"]) {
  const html = join(tmp, `${lang}.html`);
  writeFileSync(html, build(lang));
  if (process.env.CV_KEEP) console.log(html);
  const pdf = join(OUT, TEXT[lang].file);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${pdf}`, pathToFileURL(html).href], { stdio: "ignore" });
  console.log("✓", pdf);
}
