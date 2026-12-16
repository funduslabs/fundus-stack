import { readRelationships } from "@fundusstack/authz";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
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
 */
export async function readTenantLinks(
  context: ApplicationContext,
  input: TenantLinksInput,
): Promise<TenantLinks> {
  const { tenantId, types } = input;
  const links: TenantLinks["links"][number][] = [];
  const owned = new Set([`tenant:${tenantId}`]);
  const foreign = new Set<string>();
  for (const type of types.filter((name) => !SHARED_DEFINITIONS.has(name))) {
    const tenants = unwrapSpiceDb(
      await readRelationships(context, {
        filter: { resourceType: type, relation: "tenant" },
        consistency: { kind: "full" },
      }),
    );
    const ofOthers = new Set(
      tenants.filter((link) => link.subject.id !== tenantId).map((link) => link.resource.id),
    );
    for (const id of ofOthers) foreign.add(`${type}:${id}`);
    for (const link of tenants.filter((candidate) => candidate.subject.id === tenantId)) {
      links.push(link);
      if (!ofOthers.has(link.resource.id)) owned.add(`${type}:${link.resource.id}`);
    }
  }
  return { links, owned, foreign };
}
