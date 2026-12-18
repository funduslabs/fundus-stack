import { readRelationships, readSchema } from "@fundusstack/authz";
import type { StoredRelationship } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { MatchingRelationshipsInput } from "../interfaces/MatchingRelationshipsInput.ts";
import { definitionNamesOf } from "./definitionNamesOf.ts";
import { spiceDbQuestionError } from "./spiceDbQuestionError.ts";

/**
 * Reads the relationships matching a filter. SpiceDB needs the resource
 * type, so without one every definition of the schema (of the namespaces,
 * when some are given) is read in turn.
 *
 * @param context - The request.
 * @param input - The filter, the freshness and the namespaces to read.
 * @returns The relationships, or why SpiceDB failed (`spiceDbQuestionError`).
 */
export async function readMatchingRelationships(
  context: RequestContext,
  input: MatchingRelationshipsInput,
): Promise<IResult<StoredRelationship[], RequestError>> {
  const { namespaces, ...read } = input;
  if (read.filter.resourceType !== undefined) {
    const relationships = await readRelationships(context, read);
    return relationships.isOk ? relationships : err(spiceDbQuestionError(relationships.error));
  }
  const schema = await readSchema(context);
  if (!schema.isOk) return err(spiceDbQuestionError(schema.error));
  const types = definitionNamesOf(schema.value).filter(
    (type) => namespaces === undefined || namespaces.some((namespace) => type.startsWith(`${namespace}/`)),
  );
  const all = await Promise.all(
    types.map((resourceType) =>
      readRelationships(context, { ...read, filter: { ...read.filter, resourceType } }),
    ),
  );
  const failed = all.find((result) => !result.isOk);
  if (failed !== undefined && !failed.isOk) return err(spiceDbQuestionError(failed.error));
  return ok(all.flatMap((result) => (result.isOk ? result.value : [])));
}
