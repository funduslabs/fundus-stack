import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantChanges } from "../interfaces/ITenantChanges.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Refuses (`409` `conflict`) what an operator, or the service that manages
 * the demos, may not change now: anything
 * about a tenant that is being deleted, the status of one that is still
 * `setting_up`, `active` for one marked for deletion
 * (cancel first), and `being_deleted` unless the tenant has been marked for
 * deletion for 30 days.
 *
 * @param tenant - The tenant as stored.
 * @param changes - What changes.
 * @returns Nothing, or the `409` of a change that is not possible now.
 */
export function assertStatusChange(tenant: ITenant, changes: ITenantChanges): IResult<void, IRequestError> {
  if (tenant.status === "being_deleted") {
    return conflict("The tenant is being deleted; it can no longer be changed.", refusedAttributeOf(changes));
  }
  if (tenant.status === "setting_up" && changes.status !== undefined) {
    return conflict("The tenant is still being set up; suspend or reactivate it afterwards.");
  }
  if (changes.status === "active" && tenant.status === "deletion_due") {
    return conflict(
      "The tenant is marked for deletion; cancel the deletion with the status suspended first.",
    );
  }
  if (changes.status !== "being_deleted") return ok(undefined);
  if (tenant.status !== "deletion_due" || tenant.markedForDeletionAt === null) {
    return conflict("Mark the tenant for deletion first.");
  }
  const allowedAt = tenant.markedForDeletionAt.getTime() + usePlatformConfig().durations.deletionPeriod;
  if (Date.now() < allowedAt) {
    return conflict(`The final deletion can start on ${new Date(allowedAt).toISOString()}.`);
  }
  return ok(undefined);
}

/** The attribute a refused change is about: `status` when it changes, else what does. */
function refusedAttributeOf(changes: ITenantChanges): "name" | "status" | "phase" | "expiresAt" {
  if (changes.status !== undefined) return "status";
  if (changes.phase !== undefined) return "phase";
  return changes.name === undefined ? "expiresAt" : "name";
}

/** The `409` of a change that is not possible now, about one attribute. */
function conflict(
  detail: string,
  attribute: "name" | "status" | "phase" | "expiresAt" = "status",
): IResult<never, IRequestError> {
  return err({ code: "conflict", detail, source: { pointer: `/data/attributes/${attribute}` } });
}
