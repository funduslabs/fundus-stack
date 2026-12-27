import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IAuthorizationStatusInput } from "../interfaces/IAuthorizationStatusInput.ts";
import type { IPendingAuthorization } from "../interfaces/IPendingAuthorization.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Records the decision on a pending authorization.
 *
 * @param transaction - The transaction of the tenant the authorization belongs to.
 * @param input - The id of the authorization and the status the decision sets.
 * @returns The updated authorization, or `internal` when it does not exist.
 */
export async function setAuthorizationStatus(
  transaction: ITenantTransaction,
  input: IAuthorizationStatusInput,
): Promise<IResult<IPendingAuthorization, IRequestError>> {
  const [authorization] = await transaction.database
    .update(oauthAuthorization)
    .set({ status: input.status })
    .where(and(eq(oauthAuthorization.tenantId, transaction.tenantId), eq(oauthAuthorization.id, input.id)))
    .returning();
  if (authorization === undefined) return err(internalError("The authorization was not updated."));
  return ok(authorization);
}
