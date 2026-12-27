import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IReadTenantProductArgs } from "../interfaces/IReadTenantProductArgs.ts";
import type { ITenantProductView } from "../interfaces/ITenantProductView.ts";
import { tenantProductViewsOf } from "./tenantProductViewsOf.ts";
import { withActiveUsers } from "./withActiveUsers.ts";

/**
 * Reads one product of the installation for a tenant (operators): whether
 * it is enabled and, if it is, how many active users hold `<slug>.use`. An
 * unknown product is `404`; the caller checked the tenant.
 *
 * @param context - The request context.
 * @param input - The tenant, the product and the counter of its users.
 * @returns The product, or why it is not answered.
 */
export async function readTenantProduct(
  context: IRequestContext,
  input: IReadTenantProductArgs,
): Promise<IResult<ITenantProductView, IRequestError>> {
  const view = (await tenantProductViewsOf(context, { tenantId: input.tenantId })).find(
    (candidate) => candidate.product.slug === input.product,
  );
  if (view === undefined) return err({ code: "not_found", detail: "The product does not exist." });
  const counted = await withActiveUsers({
    tenantId: input.tenantId,
    views: [view],
    countActiveUsers: input.countActiveUsers,
  });
  if (!counted.isOk) return counted;
  return ok(counted.value[0] ?? view);
}
