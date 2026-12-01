import type { TeamMember } from "../interfaces/TeamMember.ts";
import { malformedAnswer } from "./malformedAnswer.ts";

/** A resource identifier of `GET /teams/{id}/relationships/members` as a `TeamMember`. */
export function toTeamMember(value: unknown): TeamMember {
  if (
    typeof value !== "object" ||
    value === null ||
    !("type" in value) ||
    (value.type !== "users" && value.type !== "service-accounts") ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    value.id === ""
  ) {
    throw malformedAnswer("GET /organization/teams/{id}/relationships/members");
  }
  return { type: value.type, id: value.id };
}
