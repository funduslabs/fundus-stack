import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { VerificationResult } from "../interfaces/VerificationResult.ts";
import { wrongCodeError } from "./wrongCodeError.ts";

/**
 * The outcome of a verified code, or the `422` of a wrong one, after the
 * transaction committed the used attempt.
 *
 * @param result - The result of the check inside the transaction.
 * @returns The outcome, or the `422`.
 */
export function unwrapVerification(result: VerificationResult): IResult<SignInOutcome, IRequestError> {
  if (result.kind === "wrong_code") return err(wrongCodeError(result.pointer));
  return ok(result.outcome);
}
