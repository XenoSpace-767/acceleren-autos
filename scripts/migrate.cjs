const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: ".env.local" });
require("dotenv").config();

const migrationsDir = path.join(__dirname, "../src/db/migrations");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS "__drizzle_migrations_applied" (
        "name" text PRIMARY KEY,
        "applied_at" timestamptz NOT NULL DEFAULT now()
      );
    `);

    const appliedRes = await client.query(
      'SELECT "name" FROM "__drizzle_migrations_applied"',
    );
    const applied = new Set(appliedRes.rows.map((r) => r.name));

    // If 0000 was already applied prior to tracking table, mark it applied when vehicles table exists
    if (!applied.has("0000_noisy_rattler.sql")) {
      const check = await client.query(
        "SELECT to_regclass('public.vehicles') AS tbl",
      );
      if (check.rows[0] && check.rows[0].tbl) {
        await client.query(
          'INSERT INTO "__drizzle_migrations_applied" ("name") VALUES ($1) ON CONFLICT DO NOTHING',
          ["0000_noisy_rattler.sql"],
        );
        applied.add("0000_noisy_rattler.sql");
      }
    }

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`⏭️  Skipping already-applied migration ${file}`);
        continue;
      }

      console.log(`🚀 Applying migration ${file} to Supabase...`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");
      const statements = sql
        .split("--> statement-breakpoint")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      await client.query("BEGIN");
      for (const stmt of statements) {
        await client.query(stmt);
      }
      await client.query(
        'INSERT INTO "__drizzle_migrations_applied" ("name") VALUES ($1)',
        [file],
      );
      await client.query("COMMIT");
      console.log(`✅ Applied ${file}`);
    }

    console.log("✅ All Supabase migrations are up-to-date!");
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("❌ Migration error:", err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
