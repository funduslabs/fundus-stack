import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { ICustomerService } from "../interfaces/ICustomerService.ts";
import { fieldOf } from "./fieldOf.ts";
import { toResource } from "./toResource.ts";
import { customerServiceSchema } from "../schemas/customerServiceSchema.ts";

/**
 * A customer service with the id of its `serviceAccount` relationship.
 *
 * @param value - The `customer-services` resource object of the answer, not yet checked.
 * @param operation - The operation that was answered, named in the error for a malformed object.
 * @returns The customer service, or the error for an object that is not one.
 */
export function toCustomerService(value: unknown, operation: string): IResult<ICustomerService, IApiError> {
  const customerService = toResource(value, {
    operation,
    type: "customer-services",
    schema: customerServiceSchema,
  });
  if (!customerService.isOk) return customerService;
  return ok({ ...customerService.value, serviceAccountId: serviceAccountIdOf(value) });
}

/** The id of the `serviceAccount` relationship of a resource object, `null` when it names none. */
function serviceAccountIdOf(value: unknown): string | null {
  const id = fieldOf(fieldOf(fieldOf(fieldOf(value, "relationships"), "serviceAccount"), "data"), "id");
  return typeof id === "string" ? id : null;
}
