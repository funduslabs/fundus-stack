import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * Throws `bad_request` for a blank tenant or user id.
 *
 * @param tenantId - The tenant to check.
 * @param userId - The user id to check; omitted when only the tenant matters.
 * @returns Nothing when both are set, else `bad_request`.
 */
export function checkSubject(tenantId: string, userId?: string): IResult<void, IError<"bad_request">> {
  if (typeof tenantId !== "string" || tenantId.trim() === "") {
    return err({ code: "bad_request", detail: "A tenant id is required." });
  }
  if (userId !== undefined && (typeof userId !== "string" || userId.trim() === "")) {
    return err({ code: "bad_request", detail: "A user id is required." });
  }
  return ok(undefined);
}
