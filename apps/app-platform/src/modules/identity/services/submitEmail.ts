import { attempt } from "@fundusstack/platform-sdk/core";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { applySignIn } from "./applySignIn.ts";
import { recoverSignIn } from "./recoverSignIn.ts";
import { runPending } from "./runPending.ts";

/**
 * Starts a sign-in with an email address; the platform sends it a code.
 *
 * @param flow The sign-in flow.
 * @param email The address entered.
 */
export async function submitEmail(flow: ISignInFlowContext, email: string): Promise<void> {
  return runPending(flow, async () => {
    const answer = await attempt(() => flow.requests.start(email));
    if (answer.isOk) return applySignIn(flow, answer.value, { email });
    return recoverSignIn(flow, answer.error, "submit");
  });
}
