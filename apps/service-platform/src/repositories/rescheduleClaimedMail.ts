import { and, eq, sql } from "drizzle-orm";
import type { IRescheduleClaimedMailArgs } from "../interfaces/IRescheduleClaimedMailArgs.ts";
import { mailMessage } from "../tables/mailMessage.ts";
import { withMailWorkerTransaction } from "./withMailWorkerTransaction.ts";

/**
 * Counts a failed attempt of a claimed mail, sets its next attempt and
 * releases the claim. Nothing happens when another claim holds it by now.
 *
 * @param input - The mail, the token of the claim and the time of the next attempt.
 */
export async function rescheduleClaimedMail(input: IRescheduleClaimedMailArgs): Promise<void> {
  const { mail } = input;
  await withMailWorkerTransaction((database) =>
    database
      .update(mailMessage)
      .set({
        attempts: sql`${mailMessage.attempts} + 1`,
        nextAttemptAt: input.nextAttemptAt,
        lockedUntil: null,
        claimToken: null,
      })
      .where(
        and(
          eq(mailMessage.tenantId, mail.tenantId),
          eq(mailMessage.id, mail.id),
          eq(mailMessage.claimToken, mail.claimToken),
        ),
      ),
  );
}
