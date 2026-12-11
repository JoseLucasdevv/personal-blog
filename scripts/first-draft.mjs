import { readFile } from "node:fs/promises";
import pg from "pg";
if (!process.env.DATABASE_URL) throw new Error("Configure DATABASE_URL.");
const draft = JSON.parse(
  await readFile(new URL("../db/first-draft.json", import.meta.url), "utf8"),
);
const { slug, ...content } = draft;
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query(
    "INSERT INTO posts (slug,content) VALUES ($1,$2) ON CONFLICT (slug) DO NOTHING",
    [slug, content],
  );
} finally {
  await client.end();
}
