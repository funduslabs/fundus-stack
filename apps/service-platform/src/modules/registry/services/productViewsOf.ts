import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IProductView } from "../interfaces/IProductView.ts";
import { findEnabledProducts } from "../repositories/findEnabledProducts.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Every installed product with whether it is enabled for the organization.
 *
 * @param context - The request context.
 * @returns The products, or why the tenant of the request is unknown.
 */
export async function productViewsOf(
  context: IRequestContext,
): Promise<IResult<IProductView[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const enabled = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findEnabledProducts(transaction),
  });
  const slugs = new Set(enabled.map((row) => row.product));
  return ok(
    useProductRegistry().products.map((product) => ({ product, isEnabled: slugs.has(product.slug) })),
  );
}
