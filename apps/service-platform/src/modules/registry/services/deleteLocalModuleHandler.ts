import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteLocalModuleRequest } from "../interfaces/IDeleteLocalModuleRequest.ts";
import { deleteLocalModule } from "./deleteLocalModule.ts";

/**
 * `DELETE /auth/local-modules/{id}`: removes a local module.
 */
export async function deleteLocalModuleHandler(
  context: IRequestContext,
  input: IDeleteLocalModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const deleted = await deleteLocalModule(context, {
    localModuleId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!deleted.isOk) return deleted;
  return ok({ status: 204 });
}
