import type { ISpiceDbEndpoint } from "@fundusstack/testing";
import { callTestSpiceDb } from "./callTestSpiceDb.ts";

/** One line of the streamed answer of `ReadRelationships`. */
interface ReadRelationshipsLine {
  readonly result?: {
    readonly relationship: {
      readonly resource: { readonly objectType: string; readonly objectId: string };
      readonly relation: string;
      readonly subject: { readonly object: { readonly objectType: string; readonly objectId: string } };
    };
  };
}

/**
 * Every relationship SpiceDB stores (fully consistent), as
 * `type:id#relation@type:id` with the ids of resource and subject, sorted.
 */
export async function readTestRelationships(
  endpoint: ISpiceDbEndpoint,
): Promise<{ readonly text: string; readonly ids: readonly string[] }[]> {
  const schema = await callTestSpiceDb(endpoint, { path: "/v1/schema/read", body: {} });
  const types = [...String(schema["schemaText"]).matchAll(/^\s*definition\s+([a-z0-9_/]+)/gmu)].map((match) =>
    String(match[1]),
  );
  const relationships: { text: string; ids: string[] }[] = [];
  for (const type of types) {
    const response = await fetch(new URL("/v1/relationships/read", endpoint.url), {
      method: "POST",
      headers: { authorization: `Bearer ${endpoint.presharedKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        consistency: { fullyConsistent: true },
        relationshipFilter: { resourceType: type },
      }),
    });
    const answer = await response.text();
    if (response.status !== 200)
      throw new Error(`SpiceDB /v1/relationships/read: ${response.status} ${answer}`);
    for (const line of answer.split("\n").filter((entry) => entry.trim() !== "")) {
      const found = (JSON.parse(line) as ReadRelationshipsLine).result?.relationship;
      if (found === undefined) continue;
      const { resource, relation, subject } = found;
      relationships.push({
        text: `${resource.objectType}:${resource.objectId}#${relation}@${subject.object.objectType}:${subject.object.objectId}`,
        ids: [resource.objectId, subject.object.objectId],
      });
    }
  }
  return relationships.toSorted((left, right) => left.text.localeCompare(right.text));
}
