import type { OperationResult } from "@fundusstack/server";
import { evaluatePermissions } from "../services/evaluatePermissions.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { EvaluateRequest } from "../interfaces/EvaluateRequest.ts";

/**
 * `POST /authz/evaluations`: answers permission checks (plain JSON).
 */
export async function evaluateHandler(
  context: RequestContext,
  input: EvaluateRequest,
): Promise<OperationResult> {
  const consistency = input.headers["fundus-consistency"];
  const allowed = await evaluatePermissions(context, {
    request: input.body,
    ...(consistency === undefined ? {} : { consistency }),
  });
  return { status: 200, document: { results: allowed.map((value) => ({ allowed: value })) } };
}
