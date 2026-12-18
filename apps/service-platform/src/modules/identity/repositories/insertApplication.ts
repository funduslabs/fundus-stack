import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { Application } from "../interfaces/Application.ts";
import type { NewApplication } from "../interfaces/NewApplication.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Inserts an application into the transaction's tenant.
 */
export async function insertApplication(
  transaction: TenantTransaction,
  input: NewApplication,
): Promise<IResult<Application, IRequestError>> {
  const [application] = await transaction.database
    .insert(oauthApplication)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (application === undefined) return err(internalError("The application was not inserted."));
  return ok(application);
}
