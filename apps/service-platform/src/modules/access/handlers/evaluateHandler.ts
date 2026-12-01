import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { evaluatePermissions } from "../services/evaluatePermissions.ts";

/**
 * `POST /authz/evaluations`: answers permission checks (plain JSON).
 */
export const evaluateHandler: OperationHandler<"evaluate"> = async (context, input) => {
  const consistency = input.headers["fundus-consistency"];
  const allowed = await evaluatePermissions(context, {
    request: input.body,
    ...(consistency === undefined ? {} : { consistency }),
  });
  return { status: 200, document: { results: allowed.map((value) => ({ allowed: value })) } };
};
