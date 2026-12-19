import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateCustomerServiceRequest } from "../interfaces/ICreateCustomerServiceRequest.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { createCustomerService } from "./createCustomerService.ts";

/**
 * `POST /organization/customer-services`: registers a customer service.
 *
 * @param context - The request's context: caller, tenant and logger.
 * @param input - The validated request with the attributes and the service account of the new service.
 * @returns The `201` with the new service, or the error of the registration, e.g. a taken slug.
 */
export async function createCustomerServiceHandler(
  context: IRequestContext,
  input: ICreateCustomerServiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { attributes, relationships } = input.body.data;
  const serviceAccountId = relationships?.serviceAccount?.data?.id;
  const created = await createCustomerService(context, {
    ...attributes,
    ...(serviceAccountId === undefined ? {} : { serviceAccountId }),
  });
  if (!created.isOk) return created;
  return ok(createResourceResult({ status: 201, resource: toCustomerServiceResource(created.value) }));
}
