import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { shareTenant } from "./shareTenant.ts";

/**
 * Why a request may no longer read or change its tenant: the demo has moved
 * to another phase since the request was authenticated. Whoever fills a demo
 * could otherwise hold back the end of a request, whose body is read only
 * after its JWT was checked, and have it carried out after the hand-over.
 * Every transaction of a tenant asks this before its work
 * (`runTenantTransaction`, `withTenantTransaction`); the lock keeps the
 * phase until the transaction ends. A tenant that was `handed_over` already,
 * which is every tenant but a demo being filled, costs nothing.
 *
 * @param context - The context of the work; that of a request names the tenant as it was when the request was authenticated.
 * @param transaction - The transaction of the work.
 * @param isTenantChanged - Whether the work changes the row of the tenant itself, which then is locked for that at once.
 * @returns The `409` `conflict`, or `undefined` when nothing changed.
 */
export async function phaseChangeOf(
  context: IDatabaseContext,
  transaction: ITenantTransaction,
  isTenantChanged = false,
): Promise<IRequestError | undefined> {
  const { tenant } = context;
  if (tenant === undefined || tenant.phase === "handed_over" || tenant.id !== transaction.tenantId) {
    return undefined;
  }
  const current = await shareTenant(transaction, isTenantChanged ? "update" : "share");
  if (current?.phase === tenant.phase) return undefined;
  return { code: "conflict", detail: "The demo moved to another phase while the request was running." };
}
