import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IConsent } from "../interfaces/IConsent.ts";
import type { IConsentSubject } from "../interfaces/IConsentSubject.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Deletes the consents of a user, of an application or of both.
 */
export async function deleteConsents(
  transaction: ITenantTransaction,
  input: IConsentSubject,
): Promise<IConsent[]> {
  return transaction.database
    .delete(oauthConsent)
    .where(
      and(
        eq(oauthConsent.tenantId, transaction.tenantId),
        input.userId === undefined ? undefined : eq(oauthConsent.userId, input.userId),
        input.applicationId === undefined ? undefined : eq(oauthConsent.applicationId, input.applicationId),
      ),
    )
    .returning();
}
