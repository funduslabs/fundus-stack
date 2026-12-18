import { FundusError } from "@fundusstack/core";
import { findCatalogPermission } from "../../../services/findCatalogPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Throws `409` `product_not_enabled` when one of the permissions to give
 * belongs to a product that is not enabled for the organization. The
 * permissions of a product that is enabled again later are given then.
 */
export async function assertProductsEnabled(
  context: RequestContext,
  permissionIds: readonly string[],
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const products = new Set(permissionIds.flatMap((id) => findCatalogPermission(context, id)?.product ?? []));
  for (const product of products) {
    if (!(await isProductEnabled(context, { tenantId, product }))) {
      throw new FundusError("product_not_enabled", `The product ${product} is not enabled.`, {
        status: 409,
      });
    }
  }
}
