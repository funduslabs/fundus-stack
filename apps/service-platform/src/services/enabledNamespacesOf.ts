import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IEnabledNamespacesOfArgs } from "../interfaces/IEnabledNamespacesOfArgs.ts";
import { toEnabledRelationship } from "./toEnabledRelationship.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useProductRegistry } from "../clients/useProductRegistry.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Which of the namespaces belong to an installed product that is enabled
 * for a tenant, as SpiceDB holds it: the relationship
 * `tenant#enabled_<namespace>@product:<slug>`, the one the product's
 * tenant-wide permissions are intersected with. Full consistency, so a
 * product that was just disabled is denied at once.
 *
 * @param input - The tenant and the namespaces to check.
 * @returns The namespaces of the enabled products, or the error of SpiceDB.
 */
export async function enabledNamespacesOf(
  input: IEnabledNamespacesOfArgs,
): Promise<IResult<ReadonlySet<string>, IRequestError>> {
  const installed = useProductRegistry().products.filter((product) =>
    input.namespaces.includes(product.namespace),
  );
  const result = await checkBulkPermissions(useSpiceDb(), {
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
