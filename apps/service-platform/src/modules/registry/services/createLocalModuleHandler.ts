import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateLocalModuleRequest } from "../interfaces/ICreateLocalModuleRequest.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { createLocalModule } from "./createLocalModule.ts";

/**
 * `POST /auth/local-modules`: enters a local module.
 */
export async function createLocalModuleHandler(
  context: IRequestContext,
  input: ICreateLocalModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createLocalModule(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toLocalModuleResource(created.value) }));
}
