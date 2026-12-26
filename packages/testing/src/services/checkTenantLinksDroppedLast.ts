import { readRelationships, type IRelationship, type ISpiceDbContext } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import { formatRelationship } from "./formatRelationship.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";

/**
 * `409` `conflict` when deleting relationships would remove the `tenant`
 * link of a resource while other relationships of it remain: those would
 * belong to no tenant, and to the next one that claims the resource. A
 * resource's other relationships go first or in the same batch. Stricter
 * than the platform today, which allows it.
 *
 * @param state - The SpiceDB the remaining relationships are read from.
 * @param deleted - The relationships the batch deletes.
 * @returns Nothing when no resource is left without its tenant, otherwise `conflict`.
 */
export async function checkTenantLinksDroppedLast(
  state: ISpiceDbContext,
  deleted: readonly IRelationship[],
): Promise<IResult<void, IFakeError>> {
  const gone = new Set(deleted.map((relationship) => formatRelationship(relationship)));
  const unlinked = deleted.filter((relationship) => relationship.relation === "tenant");
  for (const link of unlinked) {
    const remaining = await readRelationships(state, {
      filter: { resourceType: link.resource.type, resourceId: link.resource.id },
      consistency: { kind: "full" },
    });
    if (!remaining.isOk) return err(spiceDbFailure(remaining.error));
    const left = remaining.value.find((relationship) => !gone.has(formatRelationship(relationship)));
    if (left !== undefined) {
      return err({
        code: "conflict",
        detail: `${link.resource.type}:${link.resource.id} still has ${formatRelationship(left)}; delete its other relationships first or in the same batch.`,
      });
    }
  }
  return ok(undefined);
}
