"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { v2 as cloudinary } from "cloudinary";
import { requireOwner } from "@/lib/auth";
import { badgeSchema, postSchema, slugify, topics } from "@/lib/post";
import { badges, changeTrash, insertBadge, purgeExpired, save } from "@/lib/store";

const record = z.object({ id: z.uuid(), version: z.number().int().positive() });
const saveSchema = z.object({
  post: postSchema,
  publish: z.boolean(),
  existing: record.optional(),
  date: z.iso
    .datetime()
    .refine((v) => Date.parse(v) <= Date.now(), "Escolha uma data até hoje.")
    .optional(),
});
const conflict =
  "O post mudou em outra aba. Recarregue a página antes de tentar novamente.";

function refresh() {
  // A slug, o tema e a tradução anteriores também podem ter saído do ar.
  revalidatePath("/", "layout");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");
  revalidatePath("/capas/[locale]/[slug]", "page");
  revalidatePath("/temas/[topic]", "page");
  revalidatePath("/en/temas/[topic]", "page");
}
export async function savePost(input: unknown) {
  await requireOwner();
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success)
    return {
      error: "Confira título, endereço, data, imagens, glossário e blocos de texto.",
    };
  const { post, publish, existing, date } = parsed.data;
  if (
    publish &&
    [post.pt, ...(post.en ? [post.en] : [])].some(
      (e) => !e.summary || !e.blocks.length,
    )
  ) {
    return {
      error:
        "Para publicar, preencha o resumo e adicione conteúdo em cada idioma.",
    };
  }
  if (post.badges.length && (await badges(post.badges)).length !== post.badges.length) {
    return { error: "Uma das badges não foi encontrada. Atualize o painel e tente novamente." };
  }
  await purgeExpired();
  try {
    const result = await save(
      post,
      publish,
      existing?.id,
      existing?.version,
      date,
    );
    if (!result) return { error: conflict };
    refresh();
    return { saved: result };
  } catch (error) {
    if ((error as { code?: string }).code === "23505")
      return {
        error: "Este endereço já pertence a outro post, inclusive na lixeira.",
      };
    throw error;
  }
}
export async function createBadge(input: unknown) {
  await requireOwner();
  const parsed = badgeSchema.safeParse(input);
  if (!parsed.success) return { error: "Confira o nome e a cor da badge." };

  const { label, en, color } = parsed.data;
  const slug = slugify(label);
  if (!slug) return { error: "Use pelo menos uma letra ou um número no nome da badge." };
  if (Object.hasOwn(topics, slug)) return { error: "Já existe uma badge com esse nome." };

  const badge = await insertBadge({ slug, label, en: en || label, color });
  if (!badge) return { error: "Já existe uma badge com esse nome." };
  return { badge };
}
export async function setTrash(input: unknown) {
  await requireOwner();
  const parsed = record.extend({ restore: z.boolean() }).safeParse(input);
  if (!parsed.success) return { error: "Post inválido." };
  const { id, version, restore } = parsed.data;
  await purgeExpired();
  if (!(await changeTrash(id, version, restore))) return { error: conflict };
  refresh();
  return { ok: true };
}
export async function uploadImage(form: FormData) {
  await requireOwner();
  const file = form.get("file");
  if (!(file instanceof File) || !file.size || file.size > 3 * 1024 * 1024) {
    return { error: "Escolha uma imagem de até 3 MB." };
  }
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret)
    return { error: "Configure o Cloudinary para enviar imagens." };
  let bytes: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 32000000,
    });
    const metadata = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(metadata.format))
      return { error: "Use um arquivo JPEG, PNG ou WebP." };
    bytes = await image
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    return { error: "Imagem inválida ou grande demais para processar." };
  }
  const asset = "blog/" + randomUUID();
  cloudinary.config({
    cloud_name: cloud,
    api_key: key,
    api_secret: secret,
    secure: true,
  });
  try {
    await new Promise<void>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { resource_type: "image", public_id: asset, overwrite: false },
          (error) => (error ? reject(error) : resolve()),
        )
        .end(bytes);
    });
    return { asset };
  } catch {
    return { error: "O Cloudinary não concluiu o envio. Tente novamente." };
  }
}
