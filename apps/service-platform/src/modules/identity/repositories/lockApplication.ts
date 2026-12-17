import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationIdInput } from "../interfaces/ApplicationIdInput.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Reads an application of the transaction's tenant and locks it until the
 * end of the transaction.
 */
export async function lockApplication(
  transaction: TenantTransaction,
  input: ApplicationIdInput,
): Promise<Application | undefined> {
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
