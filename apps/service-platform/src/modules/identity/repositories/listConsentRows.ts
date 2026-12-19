import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IConsentRow } from "../interfaces/IConsentRow.ts";
import type { IConsentSubject } from "../interfaces/IConsentSubject.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Reads the consents of a user, of an application or of both, each with
 * its application.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The user, the application or both; an absent one matches every consent.
 * @returns The consents with their applications, oldest first.
 */
export async function listConsentRows(
  transaction: ITenantTransaction,
  input: IConsentSubject,
): Promise<IConsentRow[]> {
  return transaction.database
    .select({ consent: oauthConsent, application: oauthApplication })
    .from(oauthConsent)
    .innerJoin(
      oauthApplication,
      and(
        eq(oauthApplication.tenantId, oauthConsent.tenantId),
        eq(oauthApplication.id, oauthConsent.applicationId),
      ),
    )
    .where(
      and(
        eq(oauthConsent.tenantId, transaction.tenantId),
        input.userId === undefined ? undefined : eq(oauthConsent.userId, input.userId),
        input.applicationId === undefined ? undefined : eq(oauthConsent.applicationId, input.applicationId),
      ),
    )
    .orderBy(oauthConsent.authorizedAt, oauthConsent.id);
}
