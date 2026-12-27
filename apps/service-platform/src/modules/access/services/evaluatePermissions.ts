import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { subjectOf } from "../../../services/subjectOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IEvaluatePermissionsArgs } from "../interfaces/IEvaluatePermissionsArgs.ts";
import { answerChecks } from "./answerChecks.ts";

/**
 * Evaluates 1 to 500 permission checks of the caller itself (`answerChecks`):
 * the subject is the `sub` of its token and nothing names another one.
 *
 * @param context - The request.
 * @param input - The checks and the `Fundus-Consistency` of the request.
 * @returns Whether each check is allowed, in order, or why it could not be answered.
 */
export async function evaluatePermissions(
  context: IRequestContext,
  input: IEvaluatePermissionsArgs,
): Promise<IResult<boolean[], IRequestError>> {
  const subject = subjectOf(context);
  return answerChecks(context, {
    checks: input.request.checks.map(({ resource, permission }) => ({ resource, permission, subject })),
    ...(input.consistency === undefined ? {} : { consistency: input.consistency }),
  });
}
