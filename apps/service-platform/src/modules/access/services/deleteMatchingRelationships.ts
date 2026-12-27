import { readRelationships } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import type { IDeleteMatchingRelationshipsArgs } from "../interfaces/IDeleteMatchingRelationshipsArgs.ts";
import { deleteRelationshipBatches } from "./deleteRelationshipBatches.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Reads the relationships of a filter at full consistency and deletes for
 * good those the predicate keeps (`deleteRelationshipBatches`).
 *
 * @param input - The filter and the predicate.
 * @returns Nothing, or `500` `internal` when a call of SpiceDB fails (`spiceDbFailure`).
 */
export async function deleteMatchingRelationships(
  input: IDeleteMatchingRelationshipsArgs,
): Promise<IResult<void, IRequestError>> {
  const relationships = await readRelationships(useSpiceDb(), {
    filter: input.filter,
    consistency: { kind: "full" },
  });
  if (!relationships.isOk) return err(spiceDbFailure(relationships.error));
  return deleteRelationshipBatches(relationships.value.filter(input.isDoomed));
}
