// Datos estructurados (JSON-LD) para buscadores: WebSite, ProfilePage, Person y BlogPosting.
import { CERTS, EDUCATION, SITE, SKILL_GROUPS, t, type Lang } from "../i18n/data";

const abs = (path: string) => new URL(path, SITE.url).href;
export const PERSON_ID = abs("/#person");
const WEBSITE_ID = abs("/#website");

export function personNode(lang: Lang) {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE.name,
    alternateName: [SITE.fullName, "Francisco Acosta"],
    jobTitle: t[lang].role,
    description: t[lang].description,
    image: abs("/paco.jpg"),
    url: abs(`/${lang}/`),
    sameAs: [SITE.linkedin, SITE.github],
    worksFor: { "@type": "Organization", name: "Softtek" },
    address: { "@type": "PostalAddress", addressLocality: "Xalapa", addressRegion: "Veracruz", addressCountry: "MX" },
    knowsLanguage: ["es", "en"],
    knowsAbout: [...new Set(SKILL_GROUPS.flatMap((g) => g.items))],
    alumniOf: EDUCATION.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
    hasCredential: CERTS.map((x) => ({
      "@type": "EducationalOccupationalCredential",
      name: x.name,
      credentialCategory: "certificate",
      recognizedBy: { "@type": "Organization", name: x.issuer },
      ...(x.url ? { url: x.url } : {}),
    })),
  };
}

function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE.url,
    name: `${SITE.name} — Portfolio`,
    inLanguage: ["es", "en"],
    publisher: { "@id": PERSON_ID },
  };
}

export function profileGraph(lang: Lang) {
  const url = abs(`/${lang}/`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      {
        "@type": "ProfilePage",
        "@id": `${url}#profile`,
        url,
        name: t[lang].title,
        inLanguage: lang,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
        dateModified: new Date().toISOString(),
      },
      personNode(lang),
    ],
  };
}

export function articleGraph(opts: { lang: Lang; url: string; title: string; description: string; published: Date; updated?: Date; tags?: string[] }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      personNode(opts.lang),
      {
        "@type": "BlogPosting",
        "@id": `${opts.url}#article`,
        mainEntityOfPage: opts.url,
        headline: opts.title,
        description: opts.description,
        inLanguage: opts.lang,
        datePublished: opts.published.toISOString(),
        dateModified: (opts.updated ?? opts.published).toISOString(),
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        image: abs(`/og/og-${opts.lang}.jpg`),
        keywords: opts.tags?.join(", "),
        isPartOf: { "@id": WEBSITE_ID },
      },
    ],
  };
}
