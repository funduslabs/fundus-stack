import { attempt } from "@fundusstack/platform-sdk/core";
import { DEFAULT_RETRY_AFTER_SECONDS } from "../constants/DEFAULT_RETRY_AFTER_SECONDS.ts";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { applySignIn } from "./applySignIn.ts";
import { hasStatus } from "./hasStatus.ts";
import { restartSignIn } from "./restartSignIn.ts";

/**
 * Reads the sign-in again after an answer that says it moved on. A gone
 * sign-in (`404`) starts again; without a connection it is kept, so the
 * user can try again.
 *
 * @param flow The sign-in flow.
 */
export async function rereadSignIn(flow: ISignInFlowContext): Promise<void> {
  const current = flow.signIn();
  if (current === undefined) return restartSignIn(flow);
  const read = await attempt(() => flow.requests.read(current.id));
  if (!read.isOk) return stallSignIn(flow, read.error);
  applySignIn(flow, read.value, { isRead: true });
  return flow.setIsStalled(false);
}

/**
 * Keeps the sign-in whose state could not be read, so the user can try again.
 *
 * @param flow The sign-in flow.
 * @param failure Why the read failed.
 */
function stallSignIn(flow: ISignInFlowContext, failure: unknown): void {
  if (hasStatus(failure, 404)) return restartSignIn(flow, flow.t("signInGone"));
  const isLimited = hasStatus(failure, 429);
  if (isLimited) flow.disableFor("submit", flow.retryAfter() ?? DEFAULT_RETRY_AFTER_SECONDS);
  flow.setError(flow.t(isLimited ? "signInRateLimited" : "signInUnavailable"));
  return flow.setIsStalled(true);
}
