import type { SpiceDbEndpoint } from "../interfaces/SpiceDbEndpoint.ts";
import { parseRelationship } from "./parseRelationship.ts";

/**
 * Whether SpiceDB stores exactly this relationship (fully consistent
 * `ReadRelationships`), e.g. `team:tea_1#member@user:usr_2`,
 * `role:rol_1#assignee@team:tea_1#all_members` or a wildcard
 * `role:rol_1#platform_manage_teams@user:*`.
 */
export async function hasRelationship(endpoint: SpiceDbEndpoint, text: string): Promise<boolean> {
  const { resource, relation, subject } = parseRelationship(text);
  const response = await fetch(new URL("/v1/relationships/read", endpoint.url), {
    method: "POST",
    headers: { authorization: `Bearer ${endpoint.presharedKey}`, "content-type": "application/json" },
    body: JSON.stringify({
      consistency: { fullyConsistent: true },
      relationshipFilter: {
        resourceType: resource.type,
        optionalResourceId: resource.id,
        optionalRelation: relation,
        optionalSubjectFilter: {
          subjectType: subject.type,
          optionalSubjectId: subject.id,
          optionalRelation: { relation: subject.relation ?? "" },
        },
      },
    }),
  });
  const answer = await response.text();
  if (response.status !== 200)
    throw new Error(`SpiceDB /v1/relationships/read: ${response.status} ${answer}`);
  return answer.split("\n").some((line) => line.includes('"relationship"'));
}
