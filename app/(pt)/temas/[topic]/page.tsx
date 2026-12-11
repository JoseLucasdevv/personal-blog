import { Home } from "@/components/home";
import { topics } from "@/lib/post";
import { getPublicTopic } from "@/lib/public-topic";
export const dynamic = "force-static";
export function generateStaticParams() {
  return Object.keys(topics).map((topic) => ({ topic }));
}
type Props = { params: Promise<{ topic: string }> };
export async function generateMetadata({ params }: Props) {
  const { topic } = await params;
  return { title: (await getPublicTopic(topic)).label };
}
export default async function Page({ params }: Props) {
  const { topic } = await params;
  return <Home locale="pt" selected={await getPublicTopic(topic)} />;
}
