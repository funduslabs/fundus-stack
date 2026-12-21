import type { ISecretSourceAnswer } from "../interfaces/ISecretSourceAnswer.ts";
import type { ISourceErrorOfArgs } from "../interfaces/ISourceErrorOfArgs.ts";

/**
 * An answer of the fake secret source with a JSON:API error document.
 *
 * @param input - The status, code, detail and, for invalid input, the source of the error.
 * @returns The answer.
 */
export function sourceErrorOf(input: ISourceErrorOfArgs): ISecretSourceAnswer {
  const { status, code, detail, source } = input;
  const error = { status: String(status), code, title: detail, detail };
  return { status, body: { errors: [source === undefined ? error : { ...error, source }] } };
}
