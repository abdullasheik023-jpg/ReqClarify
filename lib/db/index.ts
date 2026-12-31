import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set");
    this.name = "DatabaseNotConfiguredError";
  }
}

type Database = NodePgDatabase<typeof schema>;

let pool: Pool | null = null;
let database: Database | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/** Lazily creates the shared pg pool so builds never open a connection. */
export function getDb(): Database {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new DatabaseNotConfiguredError();
  if (!database) {
    pool = new Pool({ connectionString, max: 3 });
    database = drizzle(pool, { schema });
  }
  return database;
}

/** Closes the pool. Used by scripts and tests; request handlers reuse the pool. */
export async function closeDb(): Promise<void> {
  if (!pool) return;
  const current = pool;
  pool = null;
  database = null;
  await current.end();
}
