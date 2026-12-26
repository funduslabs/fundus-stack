import { attempt } from "@fundusstack/platform-sdk/core";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { recoverSsoStart } from "./recoverSsoStart.ts";
import { runPending } from "./runPending.ts";

/**
 * Starts a single sign-on and sends the browser to the identity provider,
 * which sends it back to the return target, or to the sign-in with
 * `error=sso_failed`.
 *
 * @param flow The sign-in flow.
 * @param identityProviderId The identity provider the user chose.
 */
export async function startSso(flow: ISignInFlowContext, identityProviderId: string): Promise<void> {
  return runPending(flow, async () => {
    const answer = await attempt(() => flow.requests.startSso(identityProviderId, flow.returnTo));
    if (!answer.isOk) return recoverSsoStart(flow, answer.error);
    const redirectUri = answer.value.meta?.redirectUri;
    if (redirectUri === undefined) return flow.setError(flow.t("signInUnavailable"));
    flow.onRedirect(redirectUri);
  });
}
