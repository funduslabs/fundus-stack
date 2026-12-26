import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * Throws `bad_request` unless the version is an integer of at least 1.
 *
 * @param version - The key version to check.
 * @returns Nothing for a valid version, else `bad_request`.
 */
export function checkKeyVersion(version: number): IResult<void, IError<"bad_request">> {
  if (Number.isSafeInteger(version) && version >= 1) return ok(undefined);
  return err({ code: "bad_request", detail: "A key version is an integer of at least 1." });
}
