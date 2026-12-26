import { STATUS_CODES } from "node:http";
import { ERROR_CODES, type IErrorCode } from "@fundusstack/platform-sdk/core";
import type { ISecretAnswer } from "../interfaces/ISecretAnswer.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";

/**
 * The answer to a question for a secret the service does not get. It names
 * no value and repeats only what the service asked for.
 *
 * @param question - What the service asked for.
 * @param code - Why there is no value.
 * @param detail - The same for people.
 * @returns The answer.
 */
export function refusedSecretAnswerOf(
  question: ISecretQuestion,
  code: IErrorCode,
  detail: string,
): ISecretAnswer {
  const { status } = ERROR_CODES[code];
  return {
    ...("reference" in question
      ? { reference: question.reference }
      : { declaredName: question.declaredName }),
    error: { status: String(status), code, title: STATUS_CODES[status] ?? "Error", detail },
  };
}
