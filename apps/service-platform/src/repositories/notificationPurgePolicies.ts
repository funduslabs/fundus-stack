import { sql } from "drizzle-orm";
import { type PgPolicy, pgPolicy } from "drizzle-orm/pg-core";

/**
 * The row-level security policies that let the notification purge worker
 * (see `NOTIFICATION_PURGE_SETTING`) read and delete the notifications of
 * every tenant; it can neither insert nor change one.
 *
 * @returns The `select` and the `delete` policy of the worker.
 */
export function notificationPurgePolicies(): [PgPolicy, PgPolicy] {
  const worker = sql`current_setting('app.notification_purge', true) = 'on'`;
  return [
    pgPolicy("notification_purge_select", { as: "permissive", for: "select", using: worker }),
    pgPolicy("notification_purge_delete", { as: "permissive", for: "delete", using: worker }),
  ];
}
