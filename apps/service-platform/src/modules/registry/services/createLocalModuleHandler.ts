import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateLocalModuleRequest } from "../interfaces/ICreateLocalModuleRequest.ts";
import { toLocalModuleResource } from "./toLocalModuleResource.ts";
import { createLocalModule } from "./createLocalModule.ts";

/**
 * `POST /auth/local-modules`: enters a local module.
 *
 * @param context - The request's context: the calling user, tenant and logger.
 * @param input - The validated request with the attributes of the new module.
 * @returns The `201` with the new module, or the error of the entry, e.g. a taken slug.
 */
export async function createLocalModuleHandler(
  context: IRequestContext,
  input: ICreateLocalModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createLocalModule(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toLocalModuleResource(created.value) }));
}
