import postgres, { type Sql } from "postgres";

/**
 * Opens one connection to the test PostgreSQL, runs the work with it and
 * closes it. For steps that set up or inspect the database.
 */
export async function useDatabase<T>(url: string, work: (sql: Sql) => Promise<T>): Promise<T> {
  const sql = postgres(url, { max: 1, onnotice: () => {} });
  try {
    return await work(sql);
  } finally {
    await sql.end();
  }
}
