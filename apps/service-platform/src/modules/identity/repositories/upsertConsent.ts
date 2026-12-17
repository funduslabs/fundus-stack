import { createUuidV7 } from "@fundusstack/core";
import { sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Consent } from "../interfaces/Consent.ts";
import type { ConsentUpsert } from "../interfaces/ConsentUpsert.ts";
import { oauthConsent } from "../tables/oauthConsent.ts";

/**
 * Records a consent of a user to an application for a product or for
 * sign-in; an existing one keeps its `authorizedAt` and gains the claims.
 */
export async function upsertConsent(transaction: TenantTransaction, input: ConsentUpsert): Promise<Consent> {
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
  if (consent === undefined) throw new Error("The consent was not recorded.");
  return consent;
}
