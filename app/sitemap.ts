import type { MetadataRoute } from "next";
import { published } from "@/lib/store";
import { siteUrl, postPath, topics } from "@/lib/post";
export const dynamic = "force-static";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await published();
  return [
    ...["", "/en"].flatMap((prefix) =>
      [
        prefix || "/",
        ...Object.keys(topics).map((t) => prefix + "/temas/" + t),
      ].map((path) => ({ url: siteUrl + path })),
    ),
    ...posts.flatMap((p) =>
      (p.en
        ? [postPath(p.slug), postPath(p.slug, "en")]
        : [postPath(p.slug)]
      ).map((path) => ({ url: siteUrl + path, lastModified: p.updatedAt })),
    ),
  ];
}
