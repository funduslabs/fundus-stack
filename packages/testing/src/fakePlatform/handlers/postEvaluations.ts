import type { IResult } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { answerEvaluations } from "../services/answerEvaluations.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";

/**
 * `POST /api/platform/v1/authz/evaluations`: checks about the caller itself
 * (`answerEvaluations`).
 */
export async function postEvaluations(input: FakeRequest): Promise<IResult<void, FakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  return answerEvaluations({ ...input, caller: caller.value, type: "evaluations" });
}
