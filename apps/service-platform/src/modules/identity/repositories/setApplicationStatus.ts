import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { Application } from "../interfaces/Application.ts";
import type { ApplicationChangesInput } from "../interfaces/ApplicationChangesInput.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Sets the status of an application of the transaction's tenant.
 */
export async function setApplicationStatus(
  transaction: TenantTransaction,
  input: ApplicationChangesInput,
): Promise<IResult<Application, IRequestError>> {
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
