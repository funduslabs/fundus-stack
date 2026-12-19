import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRecordConsentUseArgs } from "../interfaces/IRecordConsentUseArgs.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Records that a user's consents to an application were used (`lastUsedAt`).
 *
 * @param transaction - The transaction of the tenant the user belongs to.
 * @param input - The user, the application and the time of use.
 */
export async function recordConsentUse(
  transaction: ITenantTransaction,
  input: IRecordConsentUseArgs,
): Promise<void> {
  await transaction.database
    .update(oauthConsent)
    .set({ lastUsedAt: input.at })
    .where(
      and(
        eq(oauthConsent.tenantId, transaction.tenantId),
        eq(oauthConsent.userId, input.userId),
        eq(oauthConsent.applicationId, input.applicationId),
      ),
    );
}
