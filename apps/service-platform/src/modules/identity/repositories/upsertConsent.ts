import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IConsent } from "../interfaces/IConsent.ts";
import type { IConsentUpsert } from "../interfaces/IConsentUpsert.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Records a consent of a user to an application for a product or for
 * sign-in; an existing one keeps its `authorizedAt` and gains the claims.
 *
 * @param transaction - The transaction of the tenant the user belongs to.
 * @param input - The user, the application, the product, the claims and the time of consent.
 * @returns The stored consent, or `internal` when no row came back.
 */
export async function upsertConsent(
  transaction: ITenantTransaction,
  input: IConsentUpsert,
): Promise<IResult<IConsent, IRequestError>> {
  const [consent] = await transaction.database
    .insert(oauthConsent)
    .values({
      tenantId: transaction.tenantId,
      id: createUuidV7(),
      userId: input.userId,
      applicationId: input.applicationId,
      product: input.product,
      claims: input.claims,
      authorizedAt: input.at,
      lastUsedAt: input.at,
    })
    .onConflictDoUpdate({
      target: [oauthConsent.tenantId, oauthConsent.userId, oauthConsent.applicationId, oauthConsent.product],
      set: {
        claims: sql`(select coalesce(jsonb_agg(distinct claim order by claim), '[]'::jsonb) from jsonb_array_elements_text(${oauthConsent.claims} || excluded.claims) as claim)`,
        lastUsedAt: input.at,
      },
    })
    .returning();
  if (consent === undefined) return err(internalError("The consent was not recorded."));
  return ok(consent);
}
