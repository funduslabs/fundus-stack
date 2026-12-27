import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { IVerificationResult } from "../interfaces/IVerificationResult.ts";
import { wrongCodeError } from "./wrongCodeError.ts";

/**
 * The outcome of a verified code, or the `422` of a wrong one, after the
 * transaction committed the used attempt.
 *
 * @param result - The result of the check inside the transaction.
 * @returns The outcome, or the `422`.
 */
export function unwrapVerification(result: IVerificationResult): IResult<ISignInOutcome, IRequestError> {
  if (result.kind === "wrong_code") return err(wrongCodeError(result.pointer));
  return ok(result.outcome);
}
