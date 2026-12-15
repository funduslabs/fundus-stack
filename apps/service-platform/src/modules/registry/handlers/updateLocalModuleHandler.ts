import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateLocalModuleRequest } from "../interfaces/UpdateLocalModuleRequest.ts";
import { toLocalModuleResource } from "../mappers/toLocalModuleResource.ts";
import { updateLocalModule } from "../services/updateLocalModule.ts";

/**
 * `PATCH /auth/local-modules/{id}`: changes the address of a local module or
 * switches it on or off.
 */
export async function updateLocalModuleHandler(
  context: RequestContext,
  input: UpdateLocalModuleRequest,
): Promise<OperationResult> {
  const localModule = await updateLocalModule(context, {
    localModuleId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toLocalModuleResource(localModule) });
}
