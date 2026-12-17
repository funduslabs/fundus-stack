import { FundusError } from "@fundusstack/core";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantChanges } from "../interfaces/TenantChanges.ts";
import { deletionPeriodMs } from "../../../constants/deletionPeriodMs.ts";

/**
 * Refuses (`409` `conflict`) what an operator may not change now: anything
 * about a tenant that is being deleted, `active` for one marked for deletion
 * (cancel first), and `being_deleted` unless the tenant has been marked for
 * deletion for 30 days.
 */
export function assertStatusChange(tenant: Tenant, changes: TenantChanges): void {
  if (tenant.status === "being_deleted") {
    throw conflict(
      "The tenant is being deleted; it can no longer be changed.",
      changes.status === undefined ? "name" : "status",
    );
  }
  if (changes.status === "active" && tenant.status === "deletion_due") {
    throw conflict("The tenant is marked for deletion; cancel the deletion with the status suspended first.");
  }
  if (changes.status !== "being_deleted") return;
  if (tenant.status !== "deletion_due" || tenant.markedForDeletionAt === null) {
    throw conflict("Mark the tenant for deletion first.");
  }
  const allowedAt = tenant.markedForDeletionAt.getTime() + deletionPeriodMs;
  if (Date.now() < allowedAt) {
    throw conflict(`The final deletion can start on ${new Date(allowedAt).toISOString()}.`);
  }
}

/** The `409` of a change that is not possible now, about one attribute. */
function conflict(message: string, attribute: "name" | "status" = "status"): FundusError {
  return new FundusError("conflict", message, {
    status: 409,
    details: { source: { pointer: `/data/attributes/${attribute}` } },
  });
}
