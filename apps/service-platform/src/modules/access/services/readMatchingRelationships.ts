import {
  readRelationships,
  readSchema,
  type ReadRelationshipsInput,
  type StoredRelationship,
} from "../../../shared/clients/spicedb/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";

/**
 * Reads the relationships matching a filter. SpiceDB needs at least one
 * condition, so an empty filter reads every definition of the schema in
 * turn.
 */
export async function readMatchingRelationships(
  context: RequestContext,
  input: ReadRelationshipsInput,
): Promise<StoredRelationship[]> {
  if (Object.keys(input.filter).length > 0) return readRelationships(context, input);
  const types = definitionNamesOf(await readSchema(context));
  const all = await Promise.all(
    types.map((resourceType) => readRelationships(context, { ...input, filter: { resourceType } })),
  );
  return all.flat();
}
