import { FundusError } from "@fundusstack/core";
import { findCatalogPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { readTenantLicense } from "../../registry/index.ts";

/**
 * Throws `409` `product_not_licensed` when one of the permissions to give
 * belongs to a product the organization holds no license of, in any
 * status. While a license gives no access its assignments stay and have
 * no effect (ADR G-0012 §12.6), so they can be given then too.
 */
export async function assertProductsLicensed(
  context: RequestContext,
  permissionIds: readonly string[],
): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  const products = new Set(permissionIds.flatMap((id) => findCatalogPermission(context, id)?.product ?? []));
  for (const product of products) {
    if ((await readTenantLicense(context, { tenantId, product })) === undefined) {
      throw new FundusError("product_not_licensed", `The organization holds no license of ${product}.`, {
        status: 409,
      });
    }
  }
}
