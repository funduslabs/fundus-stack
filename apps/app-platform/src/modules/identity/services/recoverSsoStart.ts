import { FundusError } from "@fundusstack/platform-sdk/core";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { loadSignInMethods } from "./loadSignInMethods.ts";

/**
 * Says why a single sign-on could not start: the provider is gone (its
 * button goes too), cannot be reached, or the platform asks to wait.
 *
 * @param flow The sign-in flow.
 * @param failure What the call rejected with.
 */
export async function recoverSsoStart(flow: ISignInFlowContext, failure: unknown): Promise<void> {
  if (!(failure instanceof FundusError)) return flow.setError(flow.t("signInUnavailable"));
  if (failure.status === 429) return flow.setError(flow.t("signInRateLimited"));
  if (failure.status === 404) {
    flow.setError(flow.t("signInSsoGone"));
    return loadSignInMethods(flow);
  }
  if (failure.status === 502) return flow.setError(flow.t("signInSsoUnreachable"));
  return flow.setError(flow.t("signInUnavailable"));
}
