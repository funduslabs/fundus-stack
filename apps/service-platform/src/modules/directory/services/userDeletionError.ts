import { toHttpError } from "@fundusstack/server";
import { FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { UserDeletion } from "../interfaces/UserDeletion.ts";

/**
 * The error of a refused user deletion: `404` for a missing user, `409` for a user its connector maintains or the last active owner.
 */
export function userDeletionError(deletion: Exclude<UserDeletion, { kind: "deleted" }>): Error {
  if (deletion.kind === "not_found") return toHttpError(notFoundError("The user"));
  if (deletion.kind === "managed_externally") {
    return new FundusError("managed_externally", "The user is deleted by its connector only.", {
      status: 409,
    });
  }
  return new FundusError("last_owner", "The organization must keep an active owner.", { status: 409 });
}
