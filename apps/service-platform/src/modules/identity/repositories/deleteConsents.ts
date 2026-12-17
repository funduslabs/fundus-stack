import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Consent } from "../interfaces/Consent.ts";
import type { ConsentSubjectInput } from "../interfaces/ConsentSubjectInput.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Deletes the consents of a user, of an application or of both.
 */
export async function deleteConsents(
  transaction: TenantTransaction,
  input: ConsentSubjectInput,
): Promise<Consent[]> {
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
