import type { CustomerService } from "../interfaces/CustomerService.ts";
import { toResource } from "./platformJsonApi.ts";

/** A customer service with the id of its `serviceAccount` relationship. */
export function toCustomerService(value: unknown, operation: string): CustomerService {
  const customerService = toResource<Omit<CustomerService, "serviceAccountId">>(value, {
    operation,
    type: "customer-services",
  });
  return { ...customerService, serviceAccountId: serviceAccountIdOf(value) };
}

/** The id of the `serviceAccount` relationship of a resource object, `null` when it names none. */
function serviceAccountIdOf(value: unknown): string | null {
  const { relationships } = value as {
    readonly relationships?: { readonly serviceAccount?: { readonly data?: { readonly id?: unknown } } };
  };
  const id = relationships?.serviceAccount?.data?.id;
  return typeof id === "string" ? id : null;
}
