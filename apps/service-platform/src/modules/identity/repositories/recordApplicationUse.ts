import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ApplicationUseInput } from "../interfaces/ApplicationUseInput.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Records that tokens were issued to an application (`lastUsedAt`).
 */
export async function recordApplicationUse(
  transaction: TenantTransaction,
  input: ApplicationUseInput,
): Promise<void> {
  await transaction.database
    .update(oauthApplication)
    .set({ lastUsedAt: input.at })
    .where(
      and(eq(oauthApplication.tenantId, transaction.tenantId), eq(oauthApplication.id, input.applicationId)),
    );
}
