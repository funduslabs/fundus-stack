import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";

/**
 * Whether the form of a customer service has an error.
 *
 * @param errors The errors by field.
 * @returns `true` when one field has an error.
 */
export function hasFieldErrors(errors: ICustomerServiceFieldErrors): boolean {
  return errors.slug !== undefined || errors.url !== undefined || errors.certificateAuthority !== undefined;
}
