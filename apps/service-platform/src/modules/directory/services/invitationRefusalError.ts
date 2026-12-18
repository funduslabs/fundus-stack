import { toHttpError } from "@fundusstack/server";
import { FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { InvitationRefusal } from "../interfaces/InvitationRefusal.ts";

/**
 * The error of a refused invitation change: `404` for a missing invitation, `422` for an unknown team, `409` for the rest.
 */
export function invitationRefusalError(refusal: InvitationRefusal): Error {
  if (refusal.kind === "not_found") return toHttpError(notFoundError("The invitation"));
  if (refusal.kind === "unknown_team") {
    return new FundusError("validation_failed", "The team does not exist.", {
      status: 422,
      details: { source: { pointer: `/data/relationships/teams/data/${refusal.index}` } },
    });
  }
  if (refusal.kind === "already_member") {
    return new FundusError("already_member", "The address already has a user in the organization.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/email" } },
    });
  }
  if (refusal.kind === "already_invited") {
    return new FundusError("already_invited", "The address has a pending invitation; resend it instead.", {
      status: 409,
      details: { source: { pointer: "/data/attributes/email" } },
    });
  }
  return new FundusError("conflict", `The invitation is ${refusal.status}.`, { status: 409 });
}
