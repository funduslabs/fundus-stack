import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { enabledNamespacesOf } from "../../../services/enabledNamespacesOf.ts";

/**
 * Whether the authorisation API may allow a permission on a resource of
 * each type in the request's tenant. A type of a product
 * (`<namespace>/…`) only while the product is enabled for the tenant:
 * the schema cannot enforce that, since a product's definitions need only
 * `& tenant->member`. A type of the platform always: the schema gates the
 * product permissions of `tenant` itself.
 *
 * @param context - The request.
 * @param types - The resource types.
 * @returns Whether each type may be allowed, in order, or why that could not be read.
 */
export async function typesOfEnabledProducts(
  context: IRequestContext,
  types: readonly string[],
): Promise<IResult<boolean[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const namespaces = types.map((type) => (type.includes("/") ? type.slice(0, type.indexOf("/")) : undefined));
  const enabled = await enabledNamespacesOf({
    tenantId: tenant.value.id,
    namespaces: namespaces.filter((namespace) => namespace !== undefined),
  });
  if (!enabled.isOk) return enabled;
  return ok(namespaces.map((namespace) => namespace === undefined || enabled.value.has(namespace)));
}
