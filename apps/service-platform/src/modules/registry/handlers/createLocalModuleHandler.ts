import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateLocalModuleRequest } from "../interfaces/CreateLocalModuleRequest.ts";
import { toLocalModuleResource } from "../mappers/toLocalModuleResource.ts";
import { createLocalModule } from "../services/createLocalModule.ts";

/**
 * `POST /auth/local-modules`: enters a local module.
 */
export async function createLocalModuleHandler(
  context: RequestContext,
  input: CreateLocalModuleRequest,
): Promise<OperationResult> {
  const created = await createLocalModule(context, input.body.data.attributes);
  return createResourceResult({ status: 201, resource: toLocalModuleResource(created) });
}
