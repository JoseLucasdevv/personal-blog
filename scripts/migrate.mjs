import { readFile } from "node:fs/promises";
import pg from "pg";

if (!process.env.DATABASE_URL)
  throw new Error("Configure DATABASE_URL antes da migração.");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(73915011)");
  await client.query(
    await readFile(new URL("../db/001-posts.sql", import.meta.url), "utf8"),
  );
  await client.query(
    await readFile(new URL("../db/002-badges.sql", import.meta.url), "utf8"),
  );
  await client.query("COMMIT");
} finally {
  await client.end();
}
