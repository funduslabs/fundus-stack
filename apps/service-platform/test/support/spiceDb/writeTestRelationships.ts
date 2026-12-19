import type { ISpiceDbEndpoint } from "@fundusstack/testing";
import { callTestSpiceDb } from "./callTestSpiceDb.ts";
import { parseRelationship } from "./parseRelationship.ts";

/**
 * Creates (`touch`) or removes (`delete`) relationships in the test SpiceDB
 * directly, written like `hasRelationship` reads them, e.g.
 * `installation:installation#member@operator:00000000-0000-7000-8000-000000000001`.
 */
export async function writeTestRelationships(
  endpoint: ISpiceDbEndpoint,
  input: { readonly operation: "touch" | "delete"; readonly relationships: readonly string[] },
): Promise<void> {
  if (input.relationships.length === 0) return;
  await callTestSpiceDb(endpoint, {
    path: "/v1/relationships/write",
    body: {
      updates: input.relationships.map((text) => {
        const { resource, relation, subject } = parseRelationship(text);
        return {
          operation: input.operation === "touch" ? "OPERATION_TOUCH" : "OPERATION_DELETE",
          relationship: {
            resource: { objectType: resource.type, objectId: resource.id },
            relation,
            subject: { object: { objectType: subject.type, objectId: subject.id } },
          },
        };
      }),
    },
  });
}
