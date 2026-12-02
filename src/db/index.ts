import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

const globalForDb = globalThis as typeof globalThis & {
  __acceleronPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__acceleronPostgresqlPool ??
  (databaseUrl
    ? new Pool({
        connectionString: databaseUrl,
        ssl:
          process.env.NODE_ENV === "production" || databaseUrl.includes("supabase.com")
            ? { rejectUnauthorized: false }
            : undefined,
      })
    : null);

if (process.env.NODE_ENV !== "production" && pool) {
  globalForDb.__acceleronPostgresqlPool = pool;
}

/**
 * Typed Drizzle database client configured with the full Acceleron Autos schema.
 */
export const db = pool
  ? drizzle(pool, { schema })
  : new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
      get(_target, prop) {
        if (!databaseUrl) {
          throw new Error(
            "DATABASE_URL is not set. Please add your Supabase connection string to .env.local to access the database.",
          );
        }
        return (drizzle(pool!, { schema }) as unknown as Record<string, unknown>)[
          prop as string
        ];
      },
    });

export { schema };
