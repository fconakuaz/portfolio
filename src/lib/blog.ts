import { getCollection, type CollectionEntry } from "astro:content";
import type { Lang } from "../i18n/data";

export type Post = CollectionEntry<"blog">;

/** Idioma y slug a partir del id "es/mi-articulo". */
export const parseId = (id: string) => {
  const [lang, ...rest] = id.split("/");
  return { lang: lang as Lang, slug: rest.join("/") };
};

/** Artículos publicados de un idioma, del más reciente al más antiguo. Los borradores solo aparecen en desarrollo. */
export async function getPosts(lang: Lang): Promise<Post[]> {
  const all = await getCollection("blog", (p) => parseId(p.id).lang === lang && (import.meta.env.DEV || !p.data.draft));
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export const postUrl = (p: Post) => {
  const { lang, slug } = parseId(p.id);
  return `/${lang}/blog/${slug}/`;
};
