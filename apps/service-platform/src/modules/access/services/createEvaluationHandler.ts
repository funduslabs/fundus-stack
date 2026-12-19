import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import { createResourceDocument, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { evaluatePermissions } from "./evaluatePermissions.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateEvaluationRequest } from "../interfaces/ICreateEvaluationRequest.ts";

/**
 * `POST /authz/evaluations`: answers a batch of permission checks. The
 * evaluation is one resource, which is not stored.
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
        attributes: { results: allowed.value.map((value) => ({ isAllowed: value })) },
      },
    }),
  });
}
