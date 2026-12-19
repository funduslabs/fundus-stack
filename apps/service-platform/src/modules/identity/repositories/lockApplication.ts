import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IApplicationId } from "../interfaces/IApplicationId.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Reads an application of the transaction's tenant and locks it until the
 * end of the transaction.
 */
export async function lockApplication(
  transaction: ITenantTransaction,
  input: IApplicationId,
): Promise<IApplication | undefined> {
  const [application] = await transaction.database
    .select()
    .from(oauthApplication)
    .where(
      and(eq(oauthApplication.tenantId, transaction.tenantId), eq(oauthApplication.id, input.applicationId)),
    )
    .for("update")
    .limit(1);
  return application;
}
