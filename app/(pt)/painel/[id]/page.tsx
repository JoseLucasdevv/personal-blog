import { notFound } from "next/navigation";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { adminPost, badges } from "@/lib/store";
import { Editor } from "@/components/editor";
export default async function Page({ params }: PageProps<"/painel/[id]">) {
  await requireOwner();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const post = await adminPost(id);
  if (!post) notFound();
  return <Editor initial={post} catalog={await badges()} />;
}
