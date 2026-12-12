import "server-only";
import { Pool } from "pg";
import { builtInBadges, type Badge, type Post, type PostSummary, type SavedPost } from "./post";

const runtime = globalThis as typeof globalThis & { blogPool?: Pool };
function db() {
  if (!process.env.DATABASE_URL) throw new Error("Configure DATABASE_URL.");
  return (runtime.blogPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    connectionTimeoutMillis: 8000,
  }));
}
type Row<T extends PostSummary = Post> = {
  id: string;
  slug: string;
  content: Omit<T, "slug" | "badges"> & { badges?: string[] };
  status: SavedPost["status"];
  version: number;
  published_at: Date | null;
  updated_at: Date;
};
function toPost<T extends PostSummary>(row: Row<T>) {
  return {
    ...row.content,
    badges: row.content.badges ?? [],
    id: row.id,
    slug: row.slug,
    status: row.status,
    version: row.version,
    publishedAt: row.published_at?.toISOString() ?? null,
    updatedAt: row.updated_at.toISOString(),
  };
}
export async function badges(slugs?: string[]): Promise<Badge[]> {
  const builtIn = builtInBadges.filter((badge) => !slugs || slugs.includes(badge.slug));
  const custom = slugs?.filter((slug) => !builtIn.some((badge) => badge.slug === slug));
  if (custom?.length === 0) return builtIn;
  const { rows } = custom
    ? await db().query<Badge>(
        "SELECT slug, label, en, color FROM badges WHERE slug = ANY($1)",
        [custom],
      )
    : await db().query<Badge>("SELECT slug, label, en, color FROM badges ORDER BY lower(label), slug");
  return [...builtIn, ...rows];
}
export async function insertBadge(badge: Badge) {
  const { rows } = await db().query<Badge>(
    `INSERT INTO badges (slug, label, en, color)
     VALUES ($1, $2, $3, $4) ON CONFLICT (slug) DO NOTHING
     RETURNING slug, label, en, color`,
    [badge.slug, badge.label, badge.en, badge.color],
  );
  return rows[0];
}
const summaryColumns = `id, slug, status, version, updated_at, published_at,
  content #- '{pt,blocks}' #- '{en,blocks}' #- '{pt,glossary}' #- '{en,glossary}' AS content`;
export async function published() {
  const rows = await db().query<Row<PostSummary>>(
    `SELECT ${summaryColumns} FROM posts WHERE status='published' ORDER BY published_at DESC, id`,
  );
  return rows.rows.map((row) => toPost<PostSummary>(row));
}
export async function publicPost(slug: string) {
  const { rows } = await db().query<Row>(
    "SELECT * FROM posts WHERE slug=$1 AND status='published'",
    [slug],
  );
  return rows[0] ? toPost<Post>(rows[0]) : null;
}
export async function adminPosts() {
  const { rows } = await db().query<Row<PostSummary>>(
    `SELECT ${summaryColumns} FROM posts WHERE deleted_at IS NULL OR deleted_at > now() - interval '30 days' ORDER BY updated_at DESC, id`,
  );
  return rows.map((row) => toPost<PostSummary>(row));
}
export async function adminPost(id: string) {
  const { rows } = await db().query<Row>(
    "SELECT * FROM posts WHERE id=$1 AND status <> 'trash'",
    [id],
  );
  return rows[0] ? toPost<Post>(rows[0]) : null;
}
export async function save(
  post: Post,
  publish: boolean,
  id?: string,
  version?: number,
  date?: string,
) {
  const { slug, ...content } = post;
  const status = publish ? "published" : "draft";
  if (!id) {
    const { rows } = await db().query<Row>(
      `INSERT INTO posts (slug, content, status, published_at)
      VALUES ($1, $2, $3, CASE WHEN $3='published' THEN coalesce($4::timestamptz,now()) END) RETURNING *`,
      [slug, content, status, date],
    );
    return toPost<Post>(rows[0]);
  }
  const { rows } = await db().query<Row>(
    `UPDATE posts SET slug=$1, content=$2, status=$3,
    published_at=CASE WHEN $3='published' THEN coalesce($6::timestamptz,published_at,now()) ELSE published_at END,
    version=version+1, updated_at=now() WHERE id=$4 AND version=$5 AND status <> 'trash' RETURNING *`,
    [slug, content, status, id, version, date],
  );
  return rows[0] ? toPost<Post>(rows[0]) : null;
}
export async function changeTrash(
  id: string,
  version: number,
  restore: boolean,
) {
  const { rowCount } = await db().query(
    restore
      ? `UPDATE posts SET status='draft', deleted_at=NULL, updated_at=now(), version=version+1
       WHERE id=$1 AND version=$2 AND status='trash' AND deleted_at > now() - interval '30 days'`
      : `UPDATE posts SET status='trash', deleted_at=now(), updated_at=now(), version=version+1
       WHERE id=$1 AND version=$2 AND status <> 'trash'`,
    [id, version],
  );
  return rowCount === 1;
}
export async function purgeExpired() {
  await db().query(
    "DELETE FROM posts WHERE deleted_at <= now() - interval '30 days'",
  );
}
