import { FundusError } from "@fundusstack/core";
import type { SignIn } from "../interfaces/SignIn.ts";
import { effectiveStatusOf } from "./effectiveStatusOf.ts";

/**
 * Throws `409` `conflict` unless the sign-in is in one of the statuses
 * (an expired one is `expired`).
 */
export function assertSignInStatus(signIn: SignIn, allowed: readonly SignIn["status"][]): void {
  const status = effectiveStatusOf(signIn, new Date());
  if (allowed.includes(status)) return;
  throw new FundusError("conflict", `The sign-in is ${status}; this step needs ${allowed.join(" or ")}.`, {
    status: 409,
  });
}
