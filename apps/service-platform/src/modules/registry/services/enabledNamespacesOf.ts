import { checkBulkPermissions } from "@fundusstack/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { EnabledNamespacesInput } from "../interfaces/EnabledNamespacesInput.ts";
import { toEnabledRelationship } from "../mappers/toEnabledRelationship.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Which of the namespaces belong to an installed product that is enabled
 * for a tenant, as SpiceDB holds it: the relationship
 * `tenant#enabled_<namespace>@product:<slug>`, the one the product's
 * tenant-wide permissions are intersected with. Full consistency, so a
 * product that was just disabled is denied at once.
 */
export async function enabledNamespacesOf(
  context: ApplicationContext,
  input: EnabledNamespacesInput,
): Promise<ReadonlySet<string>> {
  const installed = context.registry.products.filter((product) =>
    input.namespaces.includes(product.namespace),
  );
  const result = unwrapSpiceDb(
    await checkBulkPermissions(context, {
      checks: installed.map((product) => {
        const enabled = toEnabledRelationship({ tenantId: input.tenantId, product: product.slug });
        return { resource: enabled.resource, permission: enabled.relation, subject: enabled.subject };
      }),
      consistency: { kind: "full" },
    }),
  );
  return new Set(
    installed.flatMap((product, index) => (result.allowed[index] === true ? [product.namespace] : [])),
  );
}
