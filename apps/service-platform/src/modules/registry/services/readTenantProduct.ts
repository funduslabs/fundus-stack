import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ReadTenantProductInput } from "../interfaces/ReadTenantProductInput.ts";
import type { TenantProductView } from "../interfaces/TenantProductView.ts";
import { tenantProductViewsOf } from "./tenantProductViewsOf.ts";
import { withActiveUsers } from "./withActiveUsers.ts";

/**
 * Reads one product of the installation for a tenant (operators): whether
 * it is enabled and, if it is, how many active users hold `<slug>.use`. An
 * unknown product is `404`; the caller checked the tenant.
 */
export async function readTenantProduct(
  context: RequestContext,
  input: ReadTenantProductInput,
): Promise<TenantProductView> {
  const view = (await tenantProductViewsOf(context, { tenantId: input.tenantId })).find(
    (candidate) => candidate.product.slug === input.product,
  );
  if (view === undefined) throw new FundusError("not_found", "The product does not exist.", { status: 404 });
  const [counted] = await withActiveUsers({
    tenantId: input.tenantId,
    views: [view],
    countActiveUsers: input.countActiveUsers,
  });
  return counted ?? view;
}
