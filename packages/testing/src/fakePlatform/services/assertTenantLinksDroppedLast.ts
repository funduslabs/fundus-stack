import { readRelationships, type Relationship, type SpiceDbContext } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";
import { formatRelationship } from "../mappers/formatRelationship.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Throws `409` `conflict` when deleting relationships would remove the
 * `tenant` link of a resource while other relationships of it remain:
 * those would belong to no tenant, and to the next one that claims the
 * resource. A resource's other relationships go first or in the same
 * batch. Stricter than the platform today, which allows it.
 */
export async function assertTenantLinksDroppedLast(
  state: SpiceDbContext,
  deleted: readonly Relationship[],
): Promise<void> {
  const gone = new Set(deleted.map((relationship) => formatRelationship(relationship)));
  const unlinked = deleted.filter((relationship) => relationship.relation === "tenant");
  for (const link of unlinked) {
    const remaining = unwrapSpiceDb(
      await readRelationships(state, {
        filter: { resourceType: link.resource.type, resourceId: link.resource.id },
        consistency: { kind: "full" },
      }),
    );
    const left = remaining.find((relationship) => !gone.has(formatRelationship(relationship)));
    if (left !== undefined) {
      throw new FundusError(
        "conflict",
        `${link.resource.type}:${link.resource.id} still has ${formatRelationship(left)}; delete its other relationships first or in the same batch.`,
        { status: 409 },
      );
    }
  }
}
