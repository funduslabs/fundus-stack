import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import type { IClaimedMail } from "../interfaces/IClaimedMail.ts";
import { withMailWorkerTransaction } from "./withMailWorkerTransaction.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Claims due mails of every tenant and of the operators for this replica's
 * mail worker: due (`next_attempt_at`), not expired, not held by another
 * replica (`FOR UPDATE SKIP LOCKED`, then a lease of twice
 * `durations.mailTimeout`), longest due first. A replica that dies leaves
 * its mails to the others once the lease ends; each claim gets a new token,
 * so a replica whose lease ran out cannot change the claim of another.
 *
 * @param limit - The most mails to claim.
 * @returns The claimed mails with their claim token.
 */
export async function claimDueMails(limit: number): Promise<IClaimedMail[]> {
  const leaseMs = usePlatformConfig().durations.mailTimeout * 2;
  const claimToken = randomUUID();
  return withMailWorkerTransaction(async (database) => {
    const rows = await database.execute(sql`
      update platform.mail_message
      set locked_until = now() + ${leaseMs} * interval '1 millisecond', claim_token = ${claimToken}
      where (tenant_id, id) in (
        select tenant_id, id from platform.mail_message
        where next_attempt_at <= now() and expires_at > now()
          and (locked_until is null or locked_until < now())
        order by next_attempt_at
        limit ${limit}
        for update skip locked
      )
      returning tenant_id as "tenantId", id, kind, content, language, expires_at as "expiresAt", attempts,
        claim_token as "claimToken", created_at as "createdAt"`);
    return rows.map((row) => ({
      tenantId: String(row["tenantId"]),
      id: String(row["id"]),
      kind: String(row["kind"]),
      content: String(row["content"]),
      language: String(row["language"]),
      expiresAt: new Date(String(row["expiresAt"])),
      attempts: Number(row["attempts"]),
      claimToken: String(row["claimToken"]),
      createdAt: new Date(String(row["createdAt"])),
    }));
  });
}
