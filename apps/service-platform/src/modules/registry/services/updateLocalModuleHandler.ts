import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateLocalModuleRequest } from "../interfaces/IUpdateLocalModuleRequest.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { updateLocalModule } from "./updateLocalModule.ts";

/**
 * `PATCH /auth/local-modules/{id}`: changes the address of a local module or
 * switches it on or off.
 *
 * @param context - The request's context: the calling user, tenant and logger.
 * @param input - The validated request with the module's id, the update document and its `If-Match`.
 * @returns The `200` with the module as stored, or the error of the update, e.g. a stale `ETag`.
 */
export async function updateLocalModuleHandler(
  context: IRequestContext,
  input: IUpdateLocalModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const localModule = await updateLocalModule(context, {
    localModuleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!localModule.isOk) return localModule;
  return ok(createResourceResult({ status: 200, resource: toLocalModuleResource(localModule.value) }));
}
