import { checkBulkPermissions } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { EnabledNamespacesInput } from "../interfaces/EnabledNamespacesInput.ts";
import { toEnabledRelationship } from "./toEnabledRelationship.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";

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
): Promise<IResult<ReadonlySet<string>, RequestError>> {
  const installed = useProductRegistry().products.filter((product) =>
    input.namespaces.includes(product.namespace),
  );
  const result = await checkBulkPermissions(context, {
    checks: installed.map((product) => {
      const enabled = toEnabledRelationship({ tenantId: input.tenantId, product: product.slug });
      return { resource: enabled.resource, permission: enabled.relation, subject: enabled.subject };
    }),
    consistency: { kind: "full" },
  });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  const { allowed } = result.value;
  return ok(
    new Set(installed.flatMap((product, index) => (allowed[index] === true ? [product.namespace] : []))),
  );
}
