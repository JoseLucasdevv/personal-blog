import { PublicArticle, articleMeta } from "@/lib/public-article";
import { published } from "@/lib/store";
export const dynamic = "force-static";
export async function generateStaticParams() {
  return (await published()).filter((p) => p.en).map((p) => ({ slug: p.slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return articleMeta((await params).slug, "en");
}
export default async function Page({ params }: Props) {
  return <PublicArticle slug={(await params).slug} locale="en" />;
}
