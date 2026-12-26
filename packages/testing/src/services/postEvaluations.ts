import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { answerEvaluations } from "./answerEvaluations.ts";
import { authenticateCaller } from "./authenticateCaller.ts";

/**
 * `POST /api/platform/v1/authz/evaluations`: checks about the caller itself
 * (`answerEvaluations`).
 *
 * @param input - The caller's request with its checks, the response to write and the fake platform's state.
 * @returns Nothing once the answer is written, or the error to answer, e.g. `401` for an unknown caller.
 */
export async function postEvaluations(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  return answerEvaluations({ ...input, caller: caller.value, type: "evaluations" });
}
