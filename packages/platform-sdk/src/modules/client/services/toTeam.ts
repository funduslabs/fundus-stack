import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { teamSchema } from "../schemas/teamSchema.ts";
import { fieldOf } from "./fieldOf.ts";
import { toResource } from "./toResource.ts";

/**
 * A `teams` resource object as a team, with the id of its `parent` relationship when linked.
 *
 * @param value - The resource object of the answer, not yet checked.
 * @param operation - The operation that was answered, named in the error for a malformed object.
 * @returns The team, or the error for an object that is not a team.
 */
export function toTeam(value: unknown, operation: string): IResult<ITeam, IApiError> {
  const team = toResource(value, { operation, type: "teams", schema: teamSchema });
  if (!team.isOk) return team;
  const parentId = parentIdOf(value);
  return ok(parentId === undefined ? team.value : { ...team.value, parentId });
}

/** The id of `relationships.parent.data`, `null` for none, or `undefined` when the answer does not hold it. */
function parentIdOf(value: unknown): string | null | undefined {
  const linkage = fieldOf(fieldOf(fieldOf(value, "relationships"), "parent"), "data");
  if (linkage === null) return null;
  const id = fieldOf(linkage, "id");
  return typeof id === "string" ? id : undefined;
}
