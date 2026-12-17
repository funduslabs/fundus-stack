import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";

/**
 * Starts the sign-in again with the email address.
 *
 * @param flow The sign-in flow.
 * @param message Why it starts again, if the user should know.
 */
export function restartSignIn(flow: ISignInFlowContext, message?: string): void {
  flow.remember(undefined);
  flow.setStep({ kind: "email" });
  flow.setError(message);
}
