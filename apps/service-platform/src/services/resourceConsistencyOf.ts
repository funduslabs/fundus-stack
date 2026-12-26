import type { IConsistency, IObjectReference } from "@fundusstack/server-sdk/spicedb";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { readStoredZedTokens } from "../repositories/readStoredZedTokens.ts";
import { zedTokenTableOf } from "./zedTokenTableOf.ts";

/**
 * The freshness of a check of one resource: at least as fresh as the
 * resource's stored ZedToken while it includes every membership change of
 * the tenant, else as the tenant's token of its last membership change,
 * else fully consistent, as for a resource without stored tokens.
 *
 * @param context - The request context with the tenant.
 * @param resource - The resource that is checked.
 * @returns The consistency of the check.
 */
export async function resourceConsistencyOf(
  context: IRequestContext,
  resource: IObjectReference,
): Promise<IConsistency> {
  const table = zedTokenTableOf(resource.type);
  const tenant = context.tenant;
  if (table === undefined || tenant === undefined) return { kind: "full" };
  const stored = await readStoredZedTokens({ tenantId: tenant.id, resource, table });
  const zedToken = stored.resourceToken ?? stored.tenantToken;
  return zedToken === undefined ? { kind: "full" } : { kind: "atLeastAsFresh", zedToken };
}
