import type { IResult } from "@fundusstack/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { answerEvaluations } from "./answerEvaluations.ts";
import { authenticateCaller } from "./authenticateCaller.ts";

/**
 * `POST /api/platform/v1/authz/evaluations`: checks about the caller itself
 * (`answerEvaluations`).
 */
export async function postEvaluations(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  return answerEvaluations({ ...input, caller: caller.value, type: "evaluations" });
}
