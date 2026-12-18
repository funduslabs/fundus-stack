import { readRelationships, type StoredRelationship } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { TenantLinks } from "../interfaces/TenantLinks.ts";
import type { TenantLinksInput } from "../interfaces/TenantLinksInput.ts";

/** Definitions of the base schema without a relation `tenant`: their objects belong to no tenant. */
const SHARED_DEFINITIONS: ReadonlySet<string> = new Set([
  "tenant",
  "product",
  "product_namespace",
  "operator",
  "installation",
]);

/**
 * Reads which objects of the definitions belong to a tenant, for a deletion
 * of its relationships: an object is the tenant's when its relation `tenant`
 * names the tenant and no other one.
 *
 * @param context - The application.
 * @param input - The tenant and the definitions.
 * @returns The links, owned and foreign objects, or `500` `internal` when a read fails (`spiceDbFailure`).
 */
export async function readTenantLinks(
  context: ApplicationContext,
  input: TenantLinksInput,
): Promise<IResult<TenantLinks, RequestError>> {
  const { tenantId, types } = input;
  const links: StoredRelationship[] = [];
  const owned = new Set([`tenant:${tenantId}`]);
  const foreign = new Set<string>();
  for (const type of types.filter((name) => !SHARED_DEFINITIONS.has(name))) {
    const tenants = await readRelationships(context, {
      filter: { resourceType: type, relation: "tenant" },
      consistency: { kind: "full" },
    });
    if (!tenants.isOk) return err(spiceDbFailure(tenants.error));
    const ofOthers = new Set(
      tenants.value.filter((link) => link.subject.id !== tenantId).map((link) => link.resource.id),
    );
    for (const id of ofOthers) foreign.add(`${type}:${id}`);
    for (const link of tenants.value.filter((candidate) => candidate.subject.id === tenantId)) {
      links.push(link);
      if (!ofOthers.has(link.resource.id)) owned.add(`${type}:${link.resource.id}`);
    }
  }
  return ok({ links, owned, foreign });
}
