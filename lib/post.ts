import { z } from "zod";

export const topics = {
  carreira: { label: "Carreira", en: "Career", color: "#ff6b4a" },
  projetos: { label: "Projetos", en: "Projects", color: "#ff9b3d" },
  estudos: { label: "Estudos", en: "Studies", color: "#45bdb3" },
  opiniao: { label: "Opinião", en: "Opinion", color: "#80aaff" },
  ferramentas: { label: "Ferramentas", en: "Tools", color: "#8cc760" },
  notas: { label: "Notas", en: "Notes", color: "#ffc93c" },
} as const;
export const fonts = [
  "Alegreya Sans",
  "Alegreya",
  "Space Grotesk",
  "Bricolage Grotesque",
] as const;
export const blockLabels = {
  paragraph: "Texto",
  heading: "Subtítulo",
  highlight: "Destaque",
  number: "Número grande",
  quote: "Citação",
  code: "Código",
  image: "Imagem",
} as const;
export type Kind = keyof typeof blockLabels;
export type Topic = keyof typeof topics;
export type Locale = "pt" | "en";
export type Badge = { slug: string; label: string; en: string; color: string };
export const builtInBadges = Object.entries(topics).map(([slug, topic]) => ({
  slug,
  ...topic,
}));
const assetId = z.string().regex(/^blog\/[a-f0-9-]{36}$/);
export const slugSchema = z
  .string()
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i);
export const badgeSchema = z.object({
  label: z.string().trim().min(1).max(40),
  en: z.string().trim().max(40),
  color: hexColor,
});
export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100)
    .replace(/-$/, "");
}
export const block = z.discriminatedUnion("type", [
  z.object({
    type: z.enum([
      "paragraph",
      "heading",
      "highlight",
      "number",
      "quote",
      "code",
    ]),
    text: z.string().trim().min(1).max(16000),
  }),
  z.object({
    type: z.literal("image"),
    asset: assetId,
    alt: z.string().trim().min(1).max(300),
  }),
]);
const edition = z.object({
  title: z.string().trim().min(1).max(140),
  summary: z.string().trim().max(320),
  glossary: z.array(z.object({
    term: z.string().trim().min(1).max(80),
    definition: z.string().trim().min(1).max(320),
  })).max(80).optional(),
  blocks: z.array(block).max(80),
});
export const postSchema = z
  .object({
    slug: slugSchema,
    topic: z.enum(Object.keys(topics) as [Topic, ...Topic[]]),
    badges: z.array(slugSchema).default([]),
    color: hexColor,
    font: z.enum(fonts),
    cover: assetId.nullable(),
    pt: edition,
    en: edition.nullable(),
  })
  .transform((post) => ({
    ...post,
    badges: [...new Set(post.badges)].filter((slug) => slug !== post.topic),
  }))
  .refine((p) => JSON.stringify(p).length <= 240000, "Post muito longo.");
export type Block = z.infer<typeof block>;
export type Edition = z.infer<typeof edition>;
export type Post = z.infer<typeof postSchema>;
export type SavedPost = Post & {
  id: string;
  version: number;
  status: "draft" | "published" | "trash";
  publishedAt: string | null;
  updatedAt: string;
};
// Indexes and cards only need the title and summary of each translation.
export type PostSummary = Omit<Post, "pt" | "en"> & {
  pt: Pick<Edition, "title" | "summary">;
  en: Pick<Edition, "title" | "summary"> | null;
};
export function emptyPost(): Post {
  return {
    slug: "",
    topic: "projetos",
    badges: [],
    color: topics.projetos.color,
    font: fonts[0],
    cover: null,
    pt: { title: "", summary: "", blocks: [] },
    en: null,
  };
}
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(hex: string) {
  const value = luminance(hex);
  const ratio = (ink: string) => {
    const other = luminance(ink);
    return (Math.max(value, other) + 0.05) / (Math.min(value, other) + 0.05);
  };
  const color = ratio("#2b1d14") >= ratio("#fbf3e8") ? "#2b1d14" : "#fbf3e8";
  return { color, ratio: ratio(color) };
}
export function imageUrl(asset: string, transform: string) {
  return (
    "https://res.cloudinary.com/" +
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME +
    "/image/upload/" +
    transform +
    "/" +
    asset +
    ".webp"
  );
}
export function postPath(slug: string, locale: Locale = "pt") {
  return (locale === "en" ? "/en" : "") + "/posts/" + slug;
}
export function topicPath(slug: string, locale: Locale) {
  return (locale === "en" ? "/en" : "") + "/temas/" + slug;
}
export const siteUrl = "https://blog.joselucas.dev";
