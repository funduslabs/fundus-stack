import type { ISignInFlowContext } from "../interfaces/ISignInFlowContext.ts";

/**
 * Runs work of the sign-in while the screen shows it is pending, without the last error.
 *
 * @param flow The sign-in flow.
 * @param work The work, which handles its own failures.
 */
export async function runPending(flow: ISignInFlowContext, work: () => Promise<void>): Promise<void> {
  flow.setIsPending(true);
  flow.setError(undefined);
  await work();
  flow.setIsPending(false);
}
