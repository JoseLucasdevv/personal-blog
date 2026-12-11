import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { publicPost, published } from "@/lib/store";
import { ShareCover } from "@/components/share-cover";
import { slugSchema, type Post } from "@/lib/post";

export const dynamic = "force-static";
export async function generateStaticParams() {
  return (await published()).flatMap((p) =>
    (p.en ? ["pt", "en"] : ["pt"]).map((locale) => ({ locale, slug: p.slug })),
  );
}
const fontFiles: Record<Post["font"], string> = {
  "Alegreya Sans": "alegreya-sans",
  Alegreya: "alegreya",
  "Bricolage Grotesque": "bricolage-grotesque",
  "Space Grotesk": "space-grotesk",
};
export async function GET(
  _: Request,
  { params }: { params: Promise<{ locale: string; slug: string }> },
) {
  const { locale, slug } = await params;
  if (
    (locale !== "pt" && locale !== "en") ||
    !slugSchema.safeParse(slug).success
  )
    return new Response(null, { status: 404 });
  const p = await publicPost(slug);
  const edition = p?.[locale];
  if (!p || !edition) return new Response(null, { status: 404 });
  const name = fontFiles[p.font];
  const font = await readFile(
    join(
      process.cwd(),
      "node_modules",
      "@fontsource",
      name,
      "files",
      name + "-latin-700-normal.woff",
    ),
  );
  return new ImageResponse(<ShareCover post={p} locale={locale} />, {
    width: 1200,
    height: 630,
    fonts: [{ name: p.font, data: font, weight: 700 }],
    headers: { "cache-control": "public, max-age=0, must-revalidate" },
  });
}
