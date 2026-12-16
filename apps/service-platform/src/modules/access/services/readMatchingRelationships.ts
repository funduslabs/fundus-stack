import { readRelationships, readSchema } from "@fundusstack/authz";
import type { StoredRelationship } from "@fundusstack/authz";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { MatchingRelationshipsInput } from "../interfaces/MatchingRelationshipsInput.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";
import { unwrapSpiceDb } from "../../../shared/authorization/unwrapSpiceDb.ts";

/**
 * Reads the relationships matching a filter. SpiceDB needs the resource
 * type, so without one every definition of the schema (of the namespace,
 * when one is given) is read in turn.
 */
export async function readMatchingRelationships(
  context: RequestContext,
  input: MatchingRelationshipsInput,
): Promise<StoredRelationship[]> {
  const { namespace, ...read } = input;
  if (read.filter.resourceType !== undefined) return unwrapSpiceDb(await readRelationships(context, read));
  const types = definitionNamesOf(unwrapSpiceDb(await readSchema(context))).filter(
    (type) => namespace === undefined || type.startsWith(`${namespace}/`),
  );
  const all = await Promise.all(
    types.map(async (resourceType) =>
      unwrapSpiceDb(await readRelationships(context, { ...read, filter: { ...read.filter, resourceType } })),
    ),
  );
  return all.flat();
}
