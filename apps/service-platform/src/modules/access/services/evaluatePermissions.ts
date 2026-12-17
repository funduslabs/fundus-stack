import { subjectOf } from "../../../shared/authorization/subjectOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { EvaluateInput } from "../interfaces/EvaluateInput.ts";
import { answerChecks } from "./answerChecks.ts";

/**
 * Evaluates 1 to 500 permission checks of the caller itself (`answerChecks`):
 * the subject is the `sub` of its token and nothing names another one.
 */
export async function evaluatePermissions(context: RequestContext, input: EvaluateInput): Promise<boolean[]> {
  const subject = subjectOf(context);
  return answerChecks(context, {
    checks: input.request.checks.map(({ resource, permission }) => ({ resource, permission, subject })),
    ...(input.consistency === undefined ? {} : { consistency: input.consistency }),
  });
}
