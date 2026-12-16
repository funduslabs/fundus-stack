import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { answerEvaluations } from "../services/answerEvaluations.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";

/**
 * `POST /api/platform/v1/authz/evaluations`: checks about the caller itself
 * (`answerEvaluations`).
 */
export async function postEvaluations(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  await answerEvaluations({ ...input, caller, type: "evaluations" });
}
