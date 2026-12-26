import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { evaluatePermissions } from "./evaluatePermissions.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateEvaluationRequest } from "../interfaces/ICreateEvaluationRequest.ts";

/**
 * `POST /authz/evaluations`: answers a batch of permission checks. The
 * evaluation is one resource, which is not stored.
 *
 * @param context - The request, whose tenant and caller the checks run for.
 * @param input - The validated request: the checks and the `Fundus-Consistency` header.
 * @returns The `200` answer with one result per check, or why the checks were refused.
 */
export async function createEvaluationHandler(
  context: IRequestContext,
  input: ICreateEvaluationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const consistency = input.headers["fundus-consistency"];
  const allowed = await evaluatePermissions(context, {
    request: input.body.data.attributes,
    ...(consistency === undefined ? {} : { consistency }),
  });
  if (!allowed.isOk) return allowed;
  return ok({
    status: 200,
    document: createResourceDocument({
      resource: {
        type: "evaluations",
        id: createUuidV7(),
        attributes: { results: allowed.value.map((isAllowed) => ({ isAllowed })) },
      },
    }),
  });
}
