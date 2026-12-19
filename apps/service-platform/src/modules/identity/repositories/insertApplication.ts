import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { INewApplication } from "../interfaces/INewApplication.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * Inserts an application into the transaction's tenant.
 */
export async function insertApplication(
  transaction: ITenantTransaction,
  input: INewApplication,
): Promise<IResult<IApplication, IRequestError>> {
  const [application] = await transaction.database
    .insert(oauthApplication)
    .values({ tenantId: transaction.tenantId, ...input })
    .returning();
  if (application === undefined) return err(internalError("The application was not inserted."));
  return ok(application);
}
