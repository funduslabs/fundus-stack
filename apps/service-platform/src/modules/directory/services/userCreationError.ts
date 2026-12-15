import { FundusError } from "@fundusstack/core";
import type { UserCreation } from "../interfaces/UserCreation.ts";

/**
 * The error of a refused user creation: `409` for a taken address or
 * `externalId`, `422` for an unknown team.
 */
export function userCreationError(creation: Exclude<UserCreation, { kind: "created" }>): FundusError {
  if (creation.kind === "unknown_team") {
    return new FundusError("validation_failed", "The team does not exist.", {
      status: 422,
      details: { source: { pointer: `/data/relationships/teams/data/${creation.index}` } },
    });
  }
  if (creation.kind === "external_id_taken") {
    return new FundusError("external_id_taken", "Another user of the organization has this externalId.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/externalId" } },
    });
  }
  return new FundusError("already_member", "The address already has a user in the organization.", {
    status: 409,
    details: { source: { pointer: "/data/attributes/email" } },
  });
}
