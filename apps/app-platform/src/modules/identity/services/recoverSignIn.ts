import { FundusError } from "@fundusstack/platform-sdk/core";
import type { ILoginAction } from "@fundusstack/module-sdk/components";
import { DEFAULT_RETRY_AFTER_SECONDS } from "../constants/DEFAULT_RETRY_AFTER_SECONDS.ts";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { pointsToCode } from "./pointsToCode.ts";
import { refusedForText } from "./refusedForText.ts";
import { rereadSignIn } from "./rereadSignIn.ts";
import { restartSignIn } from "./restartSignIn.ts";

/** How long the form stays off after a `429` at most. */
const LONGEST_SUBMIT_PAUSE_SECONDS = 60;

/**
 * Handles a failed call by operation and error code: turns
 * the action off after a `429`, reads the sign-in again where it may have
 * moved on, and otherwise says what went wrong.
 *
 * @param flow The sign-in flow.
 * @param failure What the call rejected with.
 * @param action The action of the `LoginScreen` that made the call.
 */
export async function recoverSignIn(
  flow: ISignInFlowContext,
  failure: unknown,
  action: ILoginAction,
): Promise<void> {
  if (!(failure instanceof FundusError)) return flow.setError(flow.t("signInUnavailable"));
  if (failure.status === 429) {
    const seconds = flow.retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS;
    // A long wait is for one address; the user can enter another meanwhile.
    flow.disableFor(action, action === "submit" ? Math.min(seconds, LONGEST_SUBMIT_PAUSE_SECONDS) : seconds);
    return flow.setError(refusedForText(flow, seconds));
  }
  // The host's own retry went wrong: the attempt does not count.
  if (failure.code === "idempotency_key_reused" || failure.code === "idempotency_key_in_use") {
    return rereadSignIn(flow);
  }
  return recoverRefusal(flow, failure);
}

/**
 * Handles a call the platform refused.
 *
 * @param flow The sign-in flow.
 * @param failure The platform's error.
 */
async function recoverRefusal(flow: ISignInFlowContext, failure: FundusError): Promise<void> {
  if (failure.status === 404 && flow.signIn() !== undefined) return restartSignIn(flow, flow.t("signInGone"));
  if (failure.status === 422 && pointsToCode(failure)) {
    flow.setError(flow.t("signInWrongCode"));
    return rereadSignIn(flow);
  }
  if (failure.status === 409) return rereadSignIn(flow);
  if (failure.status === 400 || failure.status === 422) return flow.setError(flow.t("signInInvalid"));
  return flow.setError(flow.t("signInUnavailable"));
}
