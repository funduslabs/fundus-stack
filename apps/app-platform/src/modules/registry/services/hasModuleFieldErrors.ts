import type { ICustomerModuleFieldErrors } from "../interfaces/ICustomerModuleFieldErrors.ts";

/**
 * Whether the form of a customer module has an error.
 *
 * @param errors The errors by field.
 * @returns `true` when one field has an error.
 */
export function hasModuleFieldErrors(errors: ICustomerModuleFieldErrors): boolean {
  return errors.slug !== undefined || errors.name !== undefined || errors.url !== undefined;
}
