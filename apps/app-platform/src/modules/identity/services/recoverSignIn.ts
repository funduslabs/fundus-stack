import { FundusError } from "@fundusstack/core";
import type { ILoginAction } from "@fundusstack/ui";
import { DEFAULT_RETRY_AFTER_SECONDS } from "../constants/DEFAULT_RETRY_AFTER_SECONDS.ts";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { pointsToCode } from "./pointsToCode.ts";
import { rereadSignIn } from "./rereadSignIn.ts";
import { restartSignIn } from "./restartSignIn.ts";

/**
 * Handles a failed call by operation and error code (ADR 0014 §2): turns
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
    flow.disableFor(action, flow.retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
    return flow.setError(flow.t("signInRateLimited"));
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
