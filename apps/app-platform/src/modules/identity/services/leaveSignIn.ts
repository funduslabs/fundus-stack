import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";

/**
 * Leaves the sign-in for the return target; the sign-in in progress is dropped first.
 *
 * @param flow The sign-in flow.
 */
export function leaveSignIn(flow: ISignInFlowContext): void {
  flow.remember(undefined);
  flow.onComplete();
}
