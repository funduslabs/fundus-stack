import { attempt } from "@fundusstack/platform-sdk/core";
import type { ILoginAction } from "@fundusstack/module-sdk/components";
import type { ISignInDocument } from "../interfaces/ISignInDocument.ts";
import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";
import { applySignIn } from "./applySignIn.ts";
import { recoverSignIn } from "./recoverSignIn.ts";
import { restartSignIn } from "./restartSignIn.ts";
import { runPending } from "./runPending.ts";

/**
 * Runs an operation on the sign-in in progress and shows its answer, or
 * handles its failure.
 *
 * @param flow The sign-in flow.
 * @param action The action of the `LoginScreen`, which a `429` turns off.
 * @param operation The operation on the sign-in with this id.
 */
export async function runSignInStep(
  flow: ISignInFlowContext,
  action: ILoginAction,
  operation: (id: string) => Promise<ISignInDocument>,
): Promise<void> {
  const current = flow.signIn();
  if (current === undefined) return restartSignIn(flow, flow.t("signInGone"));
  return runPending(flow, async () => {
    const answer = await attempt(() => operation(current.id));
    if (answer.isOk) return applySignIn(flow, answer.value);
    return recoverSignIn(flow, answer.error, action);
  });
}
