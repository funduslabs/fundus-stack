import type { SpiceDbEndpoint } from "../interfaces/SpiceDbEndpoint.ts";
import { callTestSpiceDb } from "./callTestSpiceDb.ts";
import { parseRelationship } from "./parseRelationship.ts";

/**
 * Whether the test SpiceDB holds the relationship, checked fully
 * consistent.
 */
export async function hasRelationship(endpoint: SpiceDbEndpoint, text: string): Promise<boolean> {
  const { resource, relation, subject } = parseRelationship(text);
  const answer = await callTestSpiceDb(endpoint, {
    path: "/v1/permissions/check",
    body: {
      consistency: { fullyConsistent: true },
      resource: { objectType: resource.type, objectId: resource.id },
      permission: relation,
      subject: {
        object: { objectType: subject.type, objectId: subject.id },
        ...(subject.relation === undefined ? {} : { optionalRelation: subject.relation }),
      },
    },
  });
  return answer["permissionship"] === "PERMISSIONSHIP_HAS_PERMISSION";
}
