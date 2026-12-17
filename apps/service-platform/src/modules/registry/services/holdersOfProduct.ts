import { lookupSubjects, spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { TenantProductInput } from "../../../interfaces/TenantProductInput.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * The ids of the users SpiceDB lists as holding `<slug>.use` in a tenant
 * (full consistency; the product must be enabled for any to hold it). They
 * may include users that are not active any more: the caller filters them.
 */
export async function holdersOfProduct(
  context: ApplicationContext,
  input: TenantProductInput,
): Promise<string[]> {
  return unwrapSpiceDb(
    await lookupSubjects(context, {
      resource: { type: "tenant", id: input.tenantId },
      permission: spiceDbPermissionNameOf(`${input.product}.use`),
      subjectType: "user",
      consistency: { kind: "full" },
    }),
  );
}
