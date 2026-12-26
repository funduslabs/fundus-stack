import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { useOpenTransactions } from "../clients/useOpenTransactions.ts";
import { runTenantTransaction } from "../repositories/runTenantTransaction.ts";

/**
 * Refuses (`409` `conflict`) a request whose demo moved to another phase since
 * it was authenticated, for work that asks only SpiceDB and opens no
 * transaction of the tenant, which would refuse it by itself
 * (`phaseChangeOf`).
 *
 * @param context - The request context with the tenant as it was when the request was authenticated.
 * @returns Nothing, or the `409`.
 */
export async function assertPhaseUnchanged(context: IRequestContext): Promise<IResult<void, IRequestError>> {
  const { tenant } = context;
  if (tenant === undefined || tenant.phase === "handed_over") return ok(undefined);
  // An open transaction of the tenant asked this already and holds the lock; another one would need a second connection.
  if (useOpenTransactions().getStore() === tenant.id) return ok(undefined);
  return runTenantTransaction(context, { tenantId: tenant.id, work: async () => ok(undefined) });
}
