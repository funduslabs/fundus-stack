import { and, eq } from "drizzle-orm";
import type { IClaimedMail } from "../interfaces/IClaimedMail.ts";
import { mailMessage } from "../tables/mailMessage.ts";
import { withMailWorkerTransaction } from "./withMailWorkerTransaction.ts";

/**
 * Deletes a claimed mail with its content: handed over, refused for good,
 * expired or unreadable. Nothing happens when another claim holds it by now.
 *
 * @param mail - The mail and the token of the worker's claim.
 */
export async function deleteClaimedMail(
  mail: Pick<IClaimedMail, "tenantId" | "id" | "claimToken">,
): Promise<void> {
  await withMailWorkerTransaction((database) =>
    database
      .delete(mailMessage)
      .where(
        and(
          eq(mailMessage.tenantId, mail.tenantId),
          eq(mailMessage.id, mail.id),
          eq(mailMessage.claimToken, mail.claimToken),
        ),
      ),
  );
}
