import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { AuthorizationStatusInput } from "../interfaces/AuthorizationStatusInput.ts";
import type { PendingAuthorization } from "../interfaces/PendingAuthorization.ts";
import { oauthAuthorization } from "../tables/oauthAuthorization.ts";

/**
 * Records the decision on a pending authorization.
 */
export async function setAuthorizationStatus(
  transaction: TenantTransaction,
  input: AuthorizationStatusInput,
): Promise<IResult<PendingAuthorization, IRequestError>> {
  const [authorization] = await transaction.database
    .update(oauthAuthorization)
    .set({ status: input.status })
    .where(and(eq(oauthAuthorization.tenantId, transaction.tenantId), eq(oauthAuthorization.id, input.id)))
    .returning();
  if (authorization === undefined) return err(internalError("The authorization was not updated."));
  return ok(authorization);
}
