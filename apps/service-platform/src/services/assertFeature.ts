import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IAssertFeatureArgs } from "../interfaces/IAssertFeatureArgs.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { shareTenant } from "../repositories/shareTenant.ts";
import { isDemoModeActive } from "./isDemoModeActive.ts";

/**
 * Refuses a feature of the platform that is off in demos, what
 * `createRequireFeature` of `@fundusstack/platform-sdk` does for a product.
 * An operation calls it after its permission check, before it calls or stores
 * anything, in the transaction of its change: the tenant is read there, on
 * the connection of the transaction, and stays in its phase until the commit.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The declared features and the name of the one that is asked for.
 * @returns Nothing, `403` `feature_off_in_demo` in a demo, or `503` `demo_mode_unknown` without the tenant's row.
 */
export async function assertFeature<const TFeatures extends readonly { readonly name: string }[]>(
  transaction: ITenantTransaction,
  input: IAssertFeatureArgs<TFeatures>,
): Promise<IResult<void, IRequestError>> {
  const tenant = await shareTenant(transaction);
  if (tenant === undefined) {
    return err({
      code: "demo_mode_unknown",
      detail: "The feature cannot be used right now. Try again later.",
    });
  }
  if (!isDemoModeActive(tenant)) return ok(undefined);
  return err({ code: "feature_off_in_demo", detail: `The feature ${input.name} is off in demos.` });
}
