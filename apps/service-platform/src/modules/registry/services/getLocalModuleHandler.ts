import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetLocalModuleRequest } from "../interfaces/IGetLocalModuleRequest.ts";
import { readLocalModule } from "./readLocalModule.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";

/**
 * `GET /auth/local-modules/{id}`: one local module of the signed-in user,
 * with the `ETag` a change or a deletion needs.
 *
 * @param context - The request's context: the calling user, tenant and logger.
 * @param input - The validated request with the module's id and sparse fieldsets.
 * @returns The `200` with the module and its `ETag`, or the error of the lookup, e.g. `not_found`.
 */
export async function getLocalModuleHandler(
  context: IRequestContext,
  input: IGetLocalModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const localModule = await readLocalModule(context, input.path.id);
  if (!localModule.isOk) return localModule;
  return ok(
    createResourceResult({
      status: 200,
      resource: toLocalModuleResource(localModule.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
