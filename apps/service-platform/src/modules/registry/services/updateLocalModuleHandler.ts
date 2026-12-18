import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateLocalModuleRequest } from "../interfaces/UpdateLocalModuleRequest.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { updateLocalModule } from "./updateLocalModule.ts";

/**
 * `PATCH /auth/local-modules/{id}`: changes the address of a local module or
 * switches it on or off.
 */
export async function updateLocalModuleHandler(
  context: RequestContext,
  input: UpdateLocalModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const localModule = await updateLocalModule(context, {
    localModuleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!localModule.isOk) return localModule;
  return ok(createResourceResult({ status: 200, resource: toLocalModuleResource(localModule.value) }));
}
