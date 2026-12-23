import { sql } from "drizzle-orm";
import type { IMailQueueKindStats } from "../interfaces/IMailQueueKindStats.ts";
import { withMailWorkerTransaction } from "./withMailWorkerTransaction.ts";

/**
 * Reads how many mails of every tenant and of the operators wait in the
 * queue, and how old the oldest is, by kind; an expired mail no longer
 * waits. Kinds without a waiting mail are missing.
 *
 * @returns The waiting mails by kind.
 */
export async function readMailQueueStats(): Promise<IMailQueueKindStats[]> {
  return withMailWorkerTransaction(async (database) => {
    const rows = await database.execute(sql`
      select kind, count(*)::int as waiting,
        extract(epoch from now() - min(created_at))::float8 as "oldestAgeSeconds"
      from platform.mail_message
      where expires_at > now()
      group by kind`);
    return rows.map((row) => ({
      kind: String(row["kind"]),
      waiting: Number(row["waiting"]),
      oldestAgeSeconds: Math.max(0, Number(row["oldestAgeSeconds"])),
    }));
  });
}
