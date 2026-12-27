import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateCustomerModuleRequest } from "../interfaces/ICreateCustomerModuleRequest.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { createCustomerModule } from "./createCustomerModule.ts";

/**
 * `POST /organization/customer-modules`: registers a customer module.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the attributes of the new module.
 * @returns The `201` with the new module, or the error of the registration, e.g. a taken slug.
 */
export async function createCustomerModuleHandler(
  context: IRequestContext,
  input: ICreateCustomerModuleRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createCustomerModule(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toCustomerModuleResource(created.value) }));
}
