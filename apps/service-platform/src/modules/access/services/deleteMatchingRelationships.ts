import { readRelationships } from "@fundusstack/authz";
import { err, type IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { MatchingDeletionInput } from "../interfaces/MatchingDeletionInput.ts";
import { deleteRelationshipBatches } from "./deleteRelationshipBatches.ts";

/**
 * Reads the relationships of a filter at full consistency and deletes for
 * good those the predicate keeps (`deleteRelationshipBatches`).
 *
 * @param context - The application.
 * @param input - The filter and the predicate.
 * @returns Nothing, or `500` `internal` when a call of SpiceDB fails (`spiceDbFailure`).
 */
export async function deleteMatchingRelationships(
  context: ApplicationContext,
  input: MatchingDeletionInput,
): Promise<IResult<void, RequestError>> {
  const relationships = await readRelationships(context, {
    filter: input.filter,
    consistency: { kind: "full" },
  });
  if (!relationships.isOk) return err(spiceDbFailure(relationships.error));
  return deleteRelationshipBatches(context, relationships.value.filter(input.isDoomed));
}
