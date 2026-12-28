import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import type { ITeamMember } from "../interfaces/ITeamMember.ts";
import { teamMemberSchema } from "../schemas/teamMemberSchema.ts";

/**
 * A resource identifier of `GET /teams/{id}/relationships/members` as a `TeamMember`.
 *
 * @param value - The resource identifier of the answer, not yet checked.
 * @returns The member, or `internal` when it is neither a user nor a service account with an id.
 */
export function toTeamMember(value: unknown): IResult<ITeamMember, IApiError> {
  const member = teamMemberSchema.safeParse(value);
  return member.success
    ? ok(member.data)
    : err(malformedAnswer("GET /organization/teams/{id}/relationships/members"));
}
