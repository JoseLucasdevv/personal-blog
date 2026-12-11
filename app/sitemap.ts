import type { MetadataRoute } from "next";
import { published } from "@/lib/store";
import { siteUrl, postPath, topicPath, topics } from "@/lib/post";
export const dynamic = "force-static";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await published();
  return [
    ...(["pt", "en"] as const).flatMap((locale) => {
      const slugs = new Set([
        ...Object.keys(topics),
        ...posts.filter((post) => post[locale]).flatMap((post) => post.badges),
      ]);
      return [
        { url: siteUrl + (locale === "en" ? "/en" : "/") },
        ...Array.from(slugs, (slug) => ({ url: siteUrl + topicPath(slug, locale) })),
      ];
    }),
    ...posts.flatMap((p) =>
      (p.en
        ? [postPath(p.slug), postPath(p.slug, "en")]
        : [postPath(p.slug)]
      ).map((path) => ({ url: siteUrl + path, lastModified: p.updatedAt })),
    ),
  ];
}
