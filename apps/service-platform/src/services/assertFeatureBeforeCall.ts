import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import type { IFeatureTransactionWork } from "../interfaces/IFeatureTransactionWork.ts";
import { runFeatureTransaction } from "./runFeatureTransaction.ts";

/**
 * Refuses a feature that is off in demos before an operation calls another
 * system or takes a key for a credential, which happens ahead of the
 * transaction of its change. It does not replace `runFeatureTransaction`
 * there: only that check still holds when the change is committed.
 * Its own short transaction has ended when it returns, so the request never
 * holds two connections of the pool. Never call it inside an open one.
 *
 * @param context - The context of the request, after its permission check.
 * @param tenantId - The tenant of the request.
 * @param feature - The feature the operation offers.
 * @returns Nothing, `403` `feature_off_in_demo` or `503` `demo_mode_unknown`.
 */
export function assertFeatureBeforeCall(
  context: IDatabaseContext,
  tenantId: string,
  feature: IFeatureTransactionWork<void, IRequestError>["feature"],
): Promise<IResult<void, IRequestError>> {
  return runFeatureTransaction(context, { tenantId, feature, work: async () => ok(undefined) });
}
