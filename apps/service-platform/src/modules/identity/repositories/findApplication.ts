import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IApplicationId } from "../interfaces/IApplicationId.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Finds an application of the transaction's tenant by id.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The id of the application.
 * @returns The application, or `undefined` when the tenant has none with this id.
 */
export async function findApplication(
  transaction: ITenantTransaction,
  input: IApplicationId,
): Promise<IApplication | undefined> {
  const [application] = await transaction.database
    .select()
    .from(oauthApplication)
    .where(
      and(eq(oauthApplication.tenantId, transaction.tenantId), eq(oauthApplication.id, input.applicationId)),
    )
    .limit(1);
  return application;
}
