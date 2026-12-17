import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { enabledNamespacesOf } from "../../../services/enabledNamespacesOf.ts";

/**
 * Whether the authorisation API may allow a permission on a resource of
 * each type in the request's tenant. A type of a product
 * (`<namespace>/…`) only while the product is enabled for the tenant:
 * the schema cannot enforce that, since a product's definitions need only
 * `& tenant->member`. A type of the platform always: the schema gates the
 * product permissions of `tenant` itself.
 */
export async function typesOfEnabledProducts(
  context: RequestContext,
  types: readonly string[],
): Promise<boolean[]> {
  const namespaces = types.map((type) => (type.includes("/") ? type.slice(0, type.indexOf("/")) : undefined));
  const enabled = await enabledNamespacesOf(context, {
    tenantId: requestTenantOf(context).id,
    namespaces: namespaces.filter((namespace) => namespace !== undefined),
  });
  return namespaces.map((namespace) => namespace === undefined || enabled.has(namespace));
}
