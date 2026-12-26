import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IStepUp } from "../interfaces/IStepUp.ts";

/**
 * Runs a sensitive change; when the platform wants a fresh proof of
 * identity first (`403 reauthentication_required`), asks the user for it
 * and runs the change once more.
 *
 * @param stepUp Asks the user to confirm the session.
 * @param change The change, sent anew on the second run (with a new `Idempotency-Key`).
 * @returns What the change returns, or `undefined` when the user cancelled.
 */
export async function withStepUp<TResult>(
  stepUp: IStepUp,
  change: () => Promise<TResult>,
): Promise<TResult | undefined> {
  try {
    return await change();
  } catch (error) {
    if (!(error instanceof FundusError) || error.code !== "reauthentication_required") throw error;
  }
  if (!(await stepUp())) return undefined;
  return change();
}
