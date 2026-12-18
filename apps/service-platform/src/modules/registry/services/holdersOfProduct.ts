import { lookupSubjects, spiceDbPermissionNameOf } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TenantProductInput } from "../../../interfaces/TenantProductInput.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";

/**
 * The ids of the users SpiceDB lists as holding `<slug>.use` in a tenant
 * (full consistency; the product must be enabled for any to hold it). They
 * may include users that are not active any more: the caller filters them.
 *
 * @param context - The application context with SpiceDB.
 * @param input - The tenant and the product.
 * @returns The ids of the users, or a `500` when SpiceDB fails.
 */
export async function holdersOfProduct(
  context: ApplicationContext,
  input: TenantProductInput,
): Promise<IResult<string[], RequestError>> {
  const holders = await lookupSubjects(context, {
    resource: { type: "tenant", id: input.tenantId },
    permission: spiceDbPermissionNameOf(`${input.product}.use`),
    subjectType: "user",
    consistency: { kind: "full" },
  });
  return holders.isOk ? ok(holders.value) : err(spiceDbFailure(holders.error));
}
