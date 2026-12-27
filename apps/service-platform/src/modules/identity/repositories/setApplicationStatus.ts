import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { ISetApplicationStatusArgs } from "../interfaces/ISetApplicationStatusArgs.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Sets the status of an application of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant the application belongs to.
 * @param input - The id of the application and its new status.
 * @returns The updated application, or `internal` when it does not exist.
 */
export async function setApplicationStatus(
  transaction: ITenantTransaction,
  input: ISetApplicationStatusArgs,
): Promise<IResult<IApplication, IRequestError>> {
  const [application] = await transaction.database
    .update(oauthApplication)
    .set({ status: input.status, updatedAt: new Date() })
    .where(
      and(eq(oauthApplication.tenantId, transaction.tenantId), eq(oauthApplication.id, input.applicationId)),
    )
    .returning();
  if (application === undefined) return err(internalError("The application was not updated."));
  return ok(application);
}
