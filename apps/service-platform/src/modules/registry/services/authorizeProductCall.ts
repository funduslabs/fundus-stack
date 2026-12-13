import { FundusError } from "@funduslabs/core";
import { holdsPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ProductCallInput } from "../interfaces/ProductCallInput.ts";
import { productCallError } from "./productCallError.ts";
import { routePermissionOf } from "./routePermissionOf.ts";

/**
 * Checks a call the proxy is to forward (ADR G-0011 §6.6.3–4): the product
 * must be available (`503` `product_unavailable`), the caller must hold
 * `<namespace>.use` and the permission of a matching route rule (`403`
 * `permission_missing`). The proxy has refused a product that is not
 * enabled for the tenant (`404`) before.
 */
export async function authorizeProductCall(context: RequestContext, input: ProductCallInput): Promise<void> {
  const { product } = input;
  if (product.status !== "available") {
    throw new FundusError("product_unavailable", `${product.slug} cannot be reached right now.`, {
      status: 503,
    });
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
