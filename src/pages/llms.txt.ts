// /llms.txt: resumen en Markdown para buscadores y asistentes con IA (https://llmstxt.org).
// Se genera desde src/i18n/data.ts, así siempre coincide con el sitio.
import { CERTS, EDUCATION, JOBS, PROJECTS, SITE, SKILL_GROUPS, CLOUD, t } from "../i18n/data";
import { getPosts, postUrl } from "../lib/blog";

export async function GET() {
  const c = t.en;
  const abs = (p: string) => new URL(p, SITE.url).href;
  const posts = [...(await getPosts("en")), ...(await getPosts("es"))];
  const role = (r: (typeof JOBS)[number]["role"]) => (typeof r === "object" ? r.en : c.roles[r]);
  const body = `# ${SITE.fullName} (${SITE.name})

> ${c.role}. ${c.description}

- Location: ${c.location}
- Availability: ${c.availability}
- LinkedIn: ${SITE.linkedin}
- GitHub: ${SITE.github}

## Pages

- [Portfolio (English)](${abs("/en/")}): profile, skills, experience, projects and contact.
- [Portafolio (Español)](${abs("/es/")}): the same content in Spanish.
${posts.length ? "- Blog: " + abs("/en/blog/") + "\n" : ""}
## About

${c.about.join("\n\n")}

## Experience

${JOBS.map((j) => `- ${role(j.role)} at ${j.company} (${j.start} – ${j.end ?? "present"})`).join("\n")}

## Skills

${SKILL_GROUPS.map((g) => `- ${g.title.en}: ${g.items.join(", ")}`).join("\n")}
- Cloud: ${CLOUD.platforms.join(", ")}; AWS: ${CLOUD.aws.map((a) => a.n).join(", ")}

## Projects

${PROJECTS.map((p) => `- ${p.name}${p.description ? ": " + p.description.en : ""}${p.technologies ? " (" + p.technologies.join(", ") + ")" : ""}${p.link ? " " + p.link : ""}`).join("\n")}

## Education

${EDUCATION.map((e) => `- ${e.en}, ${e.school}`).join("\n")}

## Certifications

${CERTS.map((x) => `- ${x.name} (${x.issuer}, ${x.date})`).join("\n")}
${posts.length ? "\n## Articles\n\n" + posts.map((p) => `- [${p.data.title}](${abs(postUrl(p))}): ${p.data.description}`).join("\n") + "\n" : ""}`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
