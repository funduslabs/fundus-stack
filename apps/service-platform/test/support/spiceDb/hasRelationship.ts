import type { ISpiceDbEndpoint } from "@fundusstack/testing";
import { parseRelationship } from "./parseRelationship.ts";

/**
 * Whether SpiceDB stores exactly this relationship (fully consistent
 * `ReadRelationships`), e.g. `team:01900000-0003-7310-8000-000000000000#member@user:01900000-0000-7320-8000-000000000000`,
 * `role:01900000-0002-7310-8000-000000000000#assignee@team:01900000-0003-7310-8000-000000000000#all_members` or a wildcard
 * `role:01900000-0002-7310-8000-000000000000#platform_manage_teams@user:*`.
 */
export async function hasRelationship(endpoint: ISpiceDbEndpoint, text: string): Promise<boolean> {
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
