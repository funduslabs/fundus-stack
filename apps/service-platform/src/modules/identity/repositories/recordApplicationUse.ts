import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRecordApplicationUseArgs } from "../interfaces/IRecordApplicationUseArgs.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Records that tokens were issued to an application (`lastUsedAt`).
 */
export async function recordApplicationUse(
  transaction: ITenantTransaction,
  input: IRecordApplicationUseArgs,
): Promise<void> {
  await transaction.database
    .update(oauthApplication)
    .set({ lastUsedAt: input.at })
    .where(
      and(eq(oauthApplication.tenantId, transaction.tenantId), eq(oauthApplication.id, input.applicationId)),
    );
}
