import { deleteRelationships, type ISpiceDbError } from "@fundusstack/server-sdk/spicedb";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { BASE_DEFINITIONS } from "../constants/BASE_DEFINITIONS.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import { fragmentDefinitionsOf } from "./fragmentDefinitionsOf.ts";

/**
 * Deletes the relationships of every definition of the base schema and of the
 * product's fragment.
 *
 * @param state - The state of the fake platform: its SpiceDB, manifest and namespace.
 * @returns The first failure, if any.
 */
export async function deleteFakeRelationships(
  state: IFakePlatformState,
): Promise<IResult<void, ISpiceDbError>> {
  const resourceTypes = [
    ...BASE_DEFINITIONS,
    ...fragmentDefinitionsOf(state.manifest.schema, state.namespace),
  ];
  for (const resourceType of resourceTypes) {
    const deleted = await deleteRelationships(state, { filter: { resourceType } });
    if (!deleted.isOk) return deleted;
  }
  return ok(undefined);
}
