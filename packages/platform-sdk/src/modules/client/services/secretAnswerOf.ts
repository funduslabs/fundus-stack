import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { isErrorCode } from "../../core/services/isErrorCode.ts";
import { ok } from "../../core/services/ok.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import type { ISecretResolutionResult } from "../interfaces/ISecretResolutionResult.ts";
import { boundSecretOf } from "./boundSecretOf.ts";

/**
 * The secret in one result of `POST /secret-resolutions`, or its error.
 *
 * @param question - The entry the service sent.
 * @param result - The result at the same position.
 * @returns The secret, the error of the result, or `internal` (`502`) for a result that does not answer the entry.
 */
export function secretAnswerOf(
  question: ISecretQuestion,
  result: ISecretResolutionResult | undefined,
): IResult<IBoundSecret, IApiError> {
  if (result === undefined || !isAnswerTo(question, result)) return malformed();
  const { reference, value, version, error } = result;
  if (error !== undefined) return value === undefined ? err(errorOf(error)) : malformed();
  if (reference === undefined || value === undefined) return malformed();
  return ok(boundSecretOf({ reference, value, ...(version === undefined ? {} : { version }) }));
}

/** The error of an answer the contract does not know. */
function malformed(): IResult<never, IApiError> {
  return err(malformedAnswer("POST /secret-resolutions"));
}

/** Whether a result repeats what the entry asked for. */
function isAnswerTo(question: ISecretQuestion, result: ISecretResolutionResult): boolean {
  return "reference" in question
    ? result.reference === question.reference
    : result.declaredName === question.declaredName;
}

/** The error of one entry; a code this version does not know keeps its status. */
function errorOf(error: NonNullable<ISecretResolutionResult["error"]>): IApiError {
  const status = Number(error.status);
  if (!Number.isInteger(status)) return malformedAnswer("POST /secret-resolutions");
  const fallback = status >= 500 ? "internal" : "forbidden";
  return {
    code: isErrorCode(error.code) ? error.code : fallback,
    detail: error.detail,
    status,
    errors: [{ code: error.code, detail: error.detail }],
  };
}
