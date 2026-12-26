import { isDeepStrictEqual } from "node:util";
import { readRelationships, type IRelationship, type ISpiceDbError } from "@fundusstack/server-sdk/spicedb";
import { ok as okResult, type IResult } from "@fundusstack/platform-sdk/core";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";

/**
 * Whether SpiceDB holds exactly this relationship.
 *
 * @param world - The scenario's world, whose fake platform holds the SpiceDB connection.
 * @param relationship - The resource, relation and subject to look for.
 * @returns `true` when SpiceDB holds it, or the SpiceDB error when the read fails.
 */
export async function relationshipExists(
  world: IFakePlatformWorld,
  relationship: IRelationship,
): Promise<IResult<boolean, ISpiceDbError>> {
  const found = await readRelationships(
    { spiceDb: world.fakePlatform.spiceDb },
    {
      filter: {
        resourceType: relationship.resource.type,
        resourceId: relationship.resource.id,
        relation: relationship.relation,
        subject: relationship.subject,
      },
      consistency: { kind: "full" },
    },
  );
  if (!found.isOk) return found;
  return okResult(found.value.some((stored) => isDeepStrictEqual(stored.subject, relationship.subject)));
}
