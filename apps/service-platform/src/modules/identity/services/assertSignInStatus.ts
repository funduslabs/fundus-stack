import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import { effectiveStatusOf } from "./effectiveStatusOf.ts";

/**
 * Refuses with `409` `conflict` unless the sign-in is in one of the
 * statuses (an expired one is `expired`).
 *
 * @param signIn - The sign-in.
 * @param allowed - The statuses the step needs.
 * @returns Nothing, or the `409`.
 */
export function assertSignInStatus(
  signIn: ISignIn,
  allowed: readonly ISignIn["status"][],
): IResult<void, IRequestError> {
  const status = effectiveStatusOf(signIn, new Date());
  if (allowed.includes(status)) return ok(undefined);
  return err({
    code: "conflict",
    detail: `The sign-in is ${status}; this step needs ${allowed.join(" or ")}.`,
  });
}
