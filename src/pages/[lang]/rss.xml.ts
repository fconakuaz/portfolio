import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { LANGS, SITE, t, type Lang } from "../../i18n/data";
import { getPosts, postUrl } from "../../lib/blog";

export function getStaticPaths() {
  return LANGS.map((lang) => ({ params: { lang } }));
}

export async function GET({ params, site }: APIContext) {
  const lang = params.lang as Lang;
  const posts = await getPosts(lang);
  return rss({
    title: `${SITE.name} — Blog`,
    description: t[lang].blogDescription,
    site: site ?? SITE.url,
    customData: `<language>${lang === "es" ? "es-MX" : "en-US"}</language>`,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: postUrl(p),
      categories: p.data.tags,
    })),
  });
}
