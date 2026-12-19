import { sql } from "drizzle-orm";
import { type PgPolicy, pgPolicy } from "drizzle-orm/pg-core";

/**
 * The row-level security policies that let the session purge worker (see
 * `SESSION_PURGE_SETTING`) read and delete the rows of every tenant; it can
 * neither insert nor change one.
 *
 * @returns The `select` and the `delete` policy of the worker.
 */
export function sessionPurgePolicies(): [PgPolicy, PgPolicy] {
  const worker = sql`current_setting('app.session_purge', true) = 'on'`;
  return [
    pgPolicy("session_purge_select", { as: "permissive", for: "select", using: worker }),
    pgPolicy("session_purge_delete", { as: "permissive", for: "delete", using: worker }),
  ];
}
