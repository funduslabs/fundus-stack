import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ConsentRow } from "../interfaces/ConsentRow.ts";
import type { ConsentSubjectInput } from "../interfaces/ConsentSubjectInput.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Reads the consents of a user, of an application or of both, each with
 * its application.
 */
export async function listConsentRows(
  transaction: TenantTransaction,
  input: ConsentSubjectInput,
): Promise<ConsentRow[]> {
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
