import { isDeepStrictEqual } from "node:util";
import { readRelationships, type IRelationship, type ISpiceDbError } from "@fundusstack/authz";
import { ok as okResult, type IResult } from "@fundusstack/core";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";

/** Whether SpiceDB holds exactly this relationship. */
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
