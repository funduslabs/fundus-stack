import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteLocalModuleRequest } from "../interfaces/IDeleteLocalModuleRequest.ts";
import { deleteLocalModule } from "./deleteLocalModule.ts";

/**
 * `DELETE /auth/local-modules/{id}`: removes a local module.
 *
 * @param context - The request's context: the calling user, tenant and logger.
 * @param input - The validated request with the module's id and its `If-Match`.
 * @returns The `204`, or the error of the removal, e.g. an unknown module or a stale `ETag`.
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
