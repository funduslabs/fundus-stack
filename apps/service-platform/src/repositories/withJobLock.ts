import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { IWithJobLockArgs } from "../interfaces/IWithJobLockArgs.ts";
import { useConnectionWaits } from "../clients/useConnectionWaits.ts";
import { limitConnectionWait } from "./limitConnectionWait.ts";

/**
 * Runs a background job that talks to other services, one replica at a time:
 * waits for the advisory lock of the job and holds it with the session, not
 * with a transaction, so none is open while the job waits for an answer. The
 * job gets the one connection that holds the lock and does all its database
 * work with it, in transactions as short as it likes; it takes none of the
 * pool. PostgreSQL gives the lock back when the connection ends, also when
 * the replica dies. A connection that is lost is not opened again: what the
 * job still wants of the database fails instead of running without the lock.
 *
 * The lock excludes `pg_advisory_xact_lock` of the same key too.
 *
 * @param input - The database, the key of the lock and the job.
 * @returns What the job returns.
 */
export async function withJobLock<TResult>(input: IWithJobLockArgs<TResult>): Promise<TResult> {
  const { pool } = input;
  const client = postgres(pool.url, {
    max: 1,
    queue_timeout: pool.connectionWait / 1000,
    // The driver replaces connections after a while, which would give the lock back.
    max_lifetime: null,
    onnotice: () => {},
    onclose: () => void client.end(),
    connection: { application_name: "service-platform job" },
  });
  try {
    const database = limitConnectionWait(drizzle({ client }), {
      waitMs: pool.connectionWait,
      onExceeded: () => useConnectionWaits().countExceeded(),
      onNested: pool.onNested,
    });
    await database.execute(sql`select pg_advisory_lock(${input.key})`);
    return await input.work(database);
  } finally {
    await client.end();
  }
}
