import { FundusError } from "@fundusstack/core";

/** Throws `bad_request` for a blank tenant or user id. */
export function checkSubject(tenantId: string, userId?: string): void {
  if (typeof tenantId !== "string" || tenantId.trim() === "") {
    throw new FundusError("bad_request", "A tenant id is required.");
  }
  if (userId !== undefined && (typeof userId !== "string" || userId.trim() === "")) {
    throw new FundusError("bad_request", "A user id is required.");
  }
}
