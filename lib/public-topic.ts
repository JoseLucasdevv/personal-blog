import { cache } from "react";
import { notFound } from "next/navigation";
import { slugSchema } from "./post";
import { badges } from "./store";

export const getPublicTopic = cache(async (slug: string) => {
  if (!slugSchema.safeParse(slug).success) notFound();
  const [badge] = await badges([slug]);
  if (!badge) notFound();
  return badge;
});
