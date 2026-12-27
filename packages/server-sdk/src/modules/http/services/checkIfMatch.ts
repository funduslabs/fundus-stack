import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ICheckIfMatchArgs } from "../interfaces/ICheckIfMatchArgs.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";

/**
 * Fails with `412` `precondition_failed` unless `If-Match` names the current
 * strong `ETag` (or is `*`). Weak tags never match (RFC 9110 §13.1.1). A
 * missing `If-Match` is rejected earlier by `readValidatedHeaders` with `428`.
 *
 * @param input - The `If-Match` header of the request and the current `ETag` of the resource.
 * @returns Nothing when the header matches, or `precondition_failed` (`412`) when it does not.
 */
export function checkIfMatch(input: ICheckIfMatchArgs): IResult<void, IRequestError> {
  const tags = input.ifMatch.split(",").map((tag) => tag.trim());
  if (tags.includes("*") || tags.includes(input.currentEtag)) return ok(undefined);
  return err({
    code: "precondition_failed",
    detail: "If-Match does not match the current ETag of the resource.",
    source: { header: "If-Match" },
  });
}
