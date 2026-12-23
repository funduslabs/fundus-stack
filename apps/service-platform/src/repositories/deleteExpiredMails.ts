import { sql } from "drizzle-orm";
import { withMailWorkerTransaction } from "./withMailWorkerTransaction.ts";

/**
 * Deletes the queued mails of every tenant and of the operators that have
 * expired, so an expired mail is never handed over.
 *
 * @returns The ids and kinds of the deleted mails, for the log.
 */
export async function deleteExpiredMails(): Promise<{ id: string; kind: string }[]> {
  return withMailWorkerTransaction(async (database) => {
    const rows = await database.execute<{ id: string; kind: string } & Record<string, unknown>>(sql`
      delete from platform.mail_message where expires_at <= now() returning id, kind`);
    return [...rows];
  });
}
