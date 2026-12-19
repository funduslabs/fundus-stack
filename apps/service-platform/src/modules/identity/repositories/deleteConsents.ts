import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IConsent } from "../interfaces/IConsent.ts";
import type { IConsentSubject } from "../interfaces/IConsentSubject.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Deletes the consents of a user, of an application or of both.
 *
 * @param transaction - The transaction of the tenant whose consents are deleted.
 * @param input - The user, the application or both; an absent one matches every consent.
 * @returns The deleted consents.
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
