import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";

/**
 * A resource identifier of `GET /teams/{id}/relationships/members` as a `TeamMember`.
 *
 * @param value - The resource identifier of the answer, not yet checked.
 * @returns The member, or `internal` when it is neither a user nor a service account with an id.
 */
export function toTeamMember(value: unknown): IResult<ITeamMember, IApiError> {
  if (
    typeof value !== "object" ||
    value === null ||
    !("type" in value) ||
    (value.type !== "users" && value.type !== "service-accounts") ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    value.id === ""
  ) {
    return err(malformedAnswer("GET /organization/teams/{id}/relationships/members"));
  }
  return ok({ type: value.type, id: value.id });
}
