import type { ISignIn } from "../interfaces/ISignIn.ts";

/**
 * The status of a sign-in at a moment: a sign-in still in progress after
 * `expiresAt` is `expired`.
 *
 * @param signIn - The sign-in with its stored status and expiry.
 * @param at - The moment the status is wanted for, usually now.
 * @returns The status at that moment.
 */
export function effectiveStatusOf(signIn: ISignIn, at: Date): ISignIn["status"] {
  const isInProgress = signIn.status !== "completed" && signIn.status !== "failed";
  return isInProgress && signIn.expiresAt.getTime() <= at.getTime() ? "expired" : signIn.status;
}
