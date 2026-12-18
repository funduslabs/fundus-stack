import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { DeleteLocalModuleRequest } from "../interfaces/DeleteLocalModuleRequest.ts";
import { deleteLocalModule } from "./deleteLocalModule.ts";

/**
 * `DELETE /auth/local-modules/{id}`: removes a local module.
 */
export async function deleteLocalModuleHandler(
  context: RequestContext,
  input: DeleteLocalModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const deleted = await deleteLocalModule(context, {
    localModuleId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!deleted.isOk) return deleted;
  return ok({ status: 204 });
}
