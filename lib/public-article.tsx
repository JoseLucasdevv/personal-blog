import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { badges, publicPost } from "./store";
import { postPath, slugSchema, type Locale } from "./post";
import { Article } from "@/components/article";

const get = cache(async (slug: string, locale: Locale) => {
  if (!slugSchema.safeParse(slug).success) notFound();
  const p = await publicPost(slug);
  if (!p?.[locale]) notFound();
  return p;
});
export async function articleMeta(
  slug: string,
  locale: Locale,
): Promise<Metadata> {
  const p = await get(slug, locale);
  const e = p[locale]!;
  return {
    title: e.title,
    description: e.summary,
    alternates: {
      canonical: postPath(slug, locale),
      languages: {
        "pt-BR": postPath(slug),
        ...(p.en ? { en: postPath(slug, "en") } : {}),
      },
    },
    openGraph: {
      type: "article",
      title: e.title,
      description: e.summary,
      publishedTime: p.publishedAt!,
      images: [
        { url: "/capas/" + locale + "/" + slug, width: 1200, height: 630 },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}
export async function PublicArticle({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  const post = await get(slug, locale);
  return (
    <main className="public-article">
      <Article post={post} locale={locale} date={post.publishedAt} badgeCatalog={await badges(post.badges)} />
    </main>
  );
}
