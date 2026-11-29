import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { VerificationResult } from "../interfaces/VerificationResult.ts";
import { wrongCodeError } from "./wrongCodeError.ts";

/**
 * The outcome of a verified code, or the `422` of a wrong one, after the
 * transaction committed the used attempt.
 */
export function unwrapVerification(result: VerificationResult): SignInOutcome {
  if (result.kind === "wrong_code") throw wrongCodeError(result.pointer);
  return result.outcome;
}
