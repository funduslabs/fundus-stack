import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Application } from "../interfaces/Application.ts";
import type { NewApplication } from "../interfaces/NewApplication.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Inserts an application into the transaction's tenant.
 */
export async function insertApplication(
  transaction: TenantTransaction,
  input: NewApplication,
): Promise<Application> {
  const [application] = await transaction.database
    .insert(oauthApplication)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (application === undefined) throw new Error("The application was not inserted.");
  return application;
}
