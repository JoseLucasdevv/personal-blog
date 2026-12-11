import { notFound } from "next/navigation";
import { Home } from "@/components/home";
import { topics, type Topic } from "@/lib/post";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(topics).map((topic) => ({ topic }));
}
type Props = { params: Promise<{ topic: string }> };
export async function generateMetadata({ params }: Props) {
  const { topic } = await params;
  return { title: topics[topic as Topic]?.label };
}
export default async function Page({ params }: Props) {
  const { topic } = await params;
  if (!Object.hasOwn(topics, topic)) notFound();
  return <Home locale="pt" selected={topic as Topic} />;
}
