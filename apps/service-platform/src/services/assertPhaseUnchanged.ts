import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { shareTenant } from "../repositories/shareTenant.ts";

/**
 * Refuses (`409` `conflict`) to create a credential when the demo of the
 * request moved to another phase since the request was authenticated. The
 * hand-over ends every credential it finds; this keeps a request that was
 * already running from storing one after it. The share lock makes one of both
 * wait for the other. Every other tenant is always in the same phase.
 *
 * @param context - The request context with the tenant as it was when the request was authenticated.
 * @param transaction - The transaction that creates the credential.
 * @returns Nothing, or the `409`.
 */
export async function assertPhaseUnchanged(
  context: IRequestContext,
  transaction: ITenantTransaction,
): Promise<IResult<void, IRequestError>> {
  const tenant = await shareTenant(transaction);
  if (tenant?.phase === context.tenant?.phase) return ok(undefined);
  return err({ code: "conflict", detail: "The demo was handed over while the request was running." });
}
