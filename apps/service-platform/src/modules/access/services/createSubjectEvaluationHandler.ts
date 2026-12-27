import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IEvaluateSubjectsRequest } from "../interfaces/IEvaluateSubjectsRequest.ts";
import { evaluateSubjectPermissions } from "./evaluateSubjectPermissions.ts";

/**
 * `POST /authz/subject-evaluations`: answers a batch of permission checks
 * about any subject. The evaluation is one resource, which is not stored.
 *
 * @param context - The request, whose tenant and caller the checks run for.
 * @param input - The validated request: the checks and the `Fundus-Consistency` header.
 * @returns The `200` answer with one result per check, or why the checks were refused.
 */
export async function createSubjectEvaluationHandler(
  context: IRequestContext,
  input: IEvaluateSubjectsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const consistency = input.headers["fundus-consistency"];
  const allowed = await evaluateSubjectPermissions(context, {
    request: input.body.data.attributes,
    ...(consistency === undefined ? {} : { consistency }),
  });
  if (!allowed.isOk) return allowed;
  return ok({
    status: 200,
    document: createResourceDocument({
      resource: {
        type: "subject-evaluations",
        id: createUuidV7(),
        attributes: { results: allowed.value.map((isAllowed) => ({ isAllowed })) },
      },
    }),
  });
}
