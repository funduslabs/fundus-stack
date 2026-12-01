import { FundusError } from "@fundusstack/core";
import { holdsPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ProductCallInput } from "../interfaces/ProductCallInput.ts";
import { hasLicensedAccess } from "./hasLicensedAccess.ts";
import { productCallError } from "./productCallError.ts";
import { routePermissionOf } from "./routePermissionOf.ts";

/**
 * Checks a call the proxy is to forward (ADR G-0011 §6.6.3–4, ADR G-0012
 * §12.5): the product must be available (`503` `product_unavailable`),
 * the organization's license must give access (`403`
 * `product_not_licensed`), the caller must hold `<namespace>.use` and the
 * permission of a matching route rule (`403` `permission_missing`).
 */
export async function authorizeProductCall(context: RequestContext, input: ProductCallInput): Promise<void> {
  const { product } = input;
  if (product.status !== "available") {
    throw new FundusError("product_unavailable", `${product.slug} cannot be reached right now.`, {
      status: 503,
    });
  }
  if (!(await hasLicensedAccess(context, { tenantId: requestTenantOf(context).id, product: product.slug }))) {
    throw productCallError("product_not_licensed", `The organization holds no license of ${product.slug}.`);
  }
  const needed = [`${product.namespace}.use`, routePermissionOf(input)].filter(
    (permission): permission is string => permission !== undefined,
  );
  for (const permissionId of needed) {
    if (!(await holdsPermission(context, { permissionId }))) {
      throw productCallError("permission_missing", `Calling this needs the permission ${permissionId}.`);
    }
  }
}
