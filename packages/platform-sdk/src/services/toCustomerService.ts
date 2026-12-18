import type { IApiError } from "@fundusstack/api-client";
import { type IResult, ok } from "@fundusstack/core";
import type { ICustomerService } from "../interfaces/ICustomerService.ts";
import { toResource } from "./toResource.ts";

/** A customer service with the id of its `serviceAccount` relationship. */
export function toCustomerService(value: unknown, operation: string): IResult<ICustomerService, IApiError> {
  const customerService = toResource<Omit<ICustomerService, "serviceAccountId">>(value, {
    operation,
    type: "customer-services",
  });
  if (!customerService.isOk) return customerService;
  return ok({ ...customerService.value, serviceAccountId: serviceAccountIdOf(value) });
}

/** The id of the `serviceAccount` relationship of a resource object, `null` when it names none. */
function serviceAccountIdOf(value: unknown): string | null {
  const { relationships } = value as {
    readonly relationships?: { readonly serviceAccount?: { readonly data?: { readonly id?: unknown } } };
  };
  const id = relationships?.serviceAccount?.data?.id;
  return typeof id === "string" ? id : null;
}
