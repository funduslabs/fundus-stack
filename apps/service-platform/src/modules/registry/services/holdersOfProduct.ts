import { lookupSubjects, spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantProduct } from "../../../interfaces/ITenantProduct.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * The ids of the users SpiceDB lists as holding `<slug>.use` in a tenant
 * (full consistency; the product must be enabled for any to hold it). They
 * may include users that are not active any more: the caller filters them.
 *
 * @param input - The tenant and the product.
 * @returns The ids of the users, or a `500` when SpiceDB fails.
 */
export async function holdersOfProduct(input: ITenantProduct): Promise<IResult<string[], IRequestError>> {
  const holders = await lookupSubjects(useSpiceDb(), {
    resource: { type: "tenant", id: input.tenantId },
    permission: spiceDbPermissionNameOf(`${input.product}.use`),
    subjectType: "user",
    consistency: { kind: "full" },
  });
  return holders.isOk ? ok(holders.value) : err(spiceDbFailure(holders.error));
}
