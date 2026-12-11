import { published } from "@/lib/store";
import { siteUrl, postPath } from "@/lib/post";
export const dynamic = "force-static";
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export async function GET() {
  const posts = await published();
  const items = posts.map((p) => {
    const url = siteUrl + postPath(p.slug);
    return `<item><title>${escape(p.pt.title)}</title><description>${escape(p.pt.summary)}</description><link>${url}</link><guid isPermaLink="false">${p.id}</guid><pubDate>${new Date(p.publishedAt!).toUTCString()}</pubDate></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>joselucasvo_ · Blog</title><link>${siteUrl}</link><description>Blog pessoal de José Lucas Oliveira sobre tecnologia, negócios e reflexões do cotidiano.</description><language>pt-BR</language>${items.join("")}</channel></rss>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
