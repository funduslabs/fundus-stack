import { readRelationships, type IRelationship } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { ITenantLinks } from "../interfaces/ITenantLinks.ts";
import type { IReadTenantLinksArgs } from "../interfaces/IReadTenantLinksArgs.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/** Definitions of the base schema without a relation `tenant`: their objects belong to no tenant. */
const SHARED_DEFINITIONS: readonly string[] = [
  "tenant",
  "product",
  "product_namespace",
  "operator",
  "installation",
] as const;

/**
 * Reads which objects of the definitions belong to a tenant, for a deletion
 * of its relationships: an object is the tenant's when its relation `tenant`
 * names the tenant and no other one.
 *
 * @param input - The tenant and the definitions.
 * @returns The links, owned and foreign objects, or `500` `internal` when a read fails (`spiceDbFailure`).
 */
export async function readTenantLinks(
  input: IReadTenantLinksArgs,
): Promise<IResult<ITenantLinks, IRequestError>> {
  const { tenantId, types } = input;
  const links: IRelationship[] = [];
  const owned = new Set([`tenant:${tenantId}`]);
  const foreign = new Set<string>();
  for (const type of types.filter((name) => !SHARED_DEFINITIONS.includes(name))) {
    const tenants = await readRelationships(useSpiceDb(), {
      filter: { resourceType: type, relation: "tenant" },
      consistency: { kind: "full" },
    });
    if (!tenants.isOk) return err(spiceDbFailure(tenants.error));
    const ofOthers = new Set(
      tenants.value.filter((link) => link.subject.id !== tenantId).map((link) => link.resource.id),
    );
    for (const id of ofOthers) foreign.add(`${type}:${id}`);
    const ofTenant = tenants.value.filter((candidate) => candidate.subject.id === tenantId);
    links.push(...ofTenant);
    for (const link of ofTenant.filter((candidate) => !ofOthers.has(candidate.resource.id)))
      owned.add(`${type}:${link.resource.id}`);
  }
  return ok({ links, owned, foreign });
}
