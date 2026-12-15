import type { OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteLocalModuleRequest } from "../interfaces/DeleteLocalModuleRequest.ts";
import { deleteLocalModule } from "../services/deleteLocalModule.ts";

/**
 * `DELETE /auth/local-modules/{id}`: removes a local module.
 */
export async function deleteLocalModuleHandler(
  context: RequestContext,
  input: DeleteLocalModuleRequest,
): Promise<OperationResult> {
  await deleteLocalModule(context, {
    localModuleId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return { status: 204 };
}
