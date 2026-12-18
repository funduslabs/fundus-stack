import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { findCatalogPermission } from "../../../services/findCatalogPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";

/**
 * Refuses with `409` `product_not_enabled` when one of the permissions to
 * give belongs to a product that is not enabled for the organization. The
 * permissions of a product that is enabled again later are given then.
 *
 * @param context - The request.
 * @param permissionIds - The permissions to give.
 * @returns Nothing, or the refusal.
 */
export async function assertProductsEnabled(
  context: RequestContext,
  permissionIds: readonly string[],
): Promise<IResult<void, RequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const products = new Set(permissionIds.flatMap((id) => findCatalogPermission(context, id)?.product ?? []));
  for (const product of products) {
    if (!(await isProductEnabled(context, { tenantId: tenant.value.id, product }))) {
      return err({ code: "product_not_enabled", detail: `The product ${product} is not enabled.` });
    }
  }
  return ok(undefined);
}
