import { toHttpError } from "@fundusstack/server";
import { FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { TeamRefusal } from "../interfaces/TeamRefusal.ts";

/**
 * The error of a refused team change: `404` for a missing team,
 * `422` for an unknown parent, `409` for the rest.
 */
export function teamRefusalError(refusal: TeamRefusal): Error {
  if (refusal.kind === "not_found") return toHttpError(notFoundError("The team"));
  if (refusal.kind === "unknown_parent") {
    return new FundusError("validation_failed", "The parent team does not exist.", {
      status: 422,
      details: { source: { pointer: "/data/relationships/parent/data" } },
    });
  }
  if (refusal.kind === "team_cycle") {
    return new FundusError("team_cycle", "A team cannot be inside itself or one of its subteams.", {
      status: 409,
      details: { source: { pointer: "/data/relationships/parent/data" } },
    });
  }
  if (refusal.kind === "team_has_subteams") {
    return new FundusError("team_has_subteams", "Delete or move the subteams first.", { status: 409 });
  }
  if (refusal.kind === "external_id_taken") {
    return new FundusError("external_id_taken", "Another team of the organization has this externalId.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/externalId" } },
    });
  }
  return new FundusError("managed_externally", `${refusal.field} is maintained by the team's connector.`, {
    status: 409,
    details: { source: { pointer: `/data/attributes/${refusal.field}` } },
  });
}
