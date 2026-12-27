import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { DEMO_FEATURES } from "../constants/DEMO_FEATURES.ts";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import type { IFeatureTransactionWork } from "../interfaces/IFeatureTransactionWork.ts";
import { runTenantTransaction } from "../repositories/runTenantTransaction.ts";
import { assertFeature } from "./assertFeature.ts";

/**
 * `runTenantTransaction` for a change that belongs to a feature which is off
 * in demos: refuses it (`assertFeature`) before the work starts. The tenant
 * stays as it was read until the commit, so it does not matter how long ago
 * the request was authenticated or how late its body arrived. The caller has
 * checked the permission before.
 *
 * @param context - The pool and the span of the work.
 * @param input - The tenant, the feature and the work.
 * @returns The value of the work, why it failed, `403` `feature_off_in_demo` or `503` `demo_mode_unknown`.
 */
export function runFeatureTransaction<TValue, TError extends IRequestError>(
  context: IDatabaseContext,
  input: IFeatureTransactionWork<TValue, TError>,
): Promise<IResult<TValue, TError | IRequestError>> {
  const { tenantId, feature, work } = input;
  return runTenantTransaction<TValue, TError | IRequestError>(context, {
    tenantId,
    work: async (transaction) => {
      const available = await assertFeature(transaction, { features: DEMO_FEATURES, name: feature });
      return available.isOk ? work(transaction) : available;
    },
  });
}
