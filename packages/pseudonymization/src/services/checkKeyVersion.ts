import { err, type IError, type IResult, ok } from "@fundusstack/core";

/** Throws `bad_request` unless the version is an integer of at least 1. */
export function checkKeyVersion(version: number): IResult<void, IError<"bad_request">> {
  if (Number.isSafeInteger(version) && version >= 1) return ok(undefined);
  return err({ code: "bad_request", detail: "A key version is an integer of at least 1." });
}
