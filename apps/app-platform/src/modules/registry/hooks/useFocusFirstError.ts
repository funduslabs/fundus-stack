import { type RefObject, useEffect } from "react";
import type { ICustomerServiceFieldErrors } from "../interfaces/ICustomerServiceFieldErrors.ts";

/**
 * Moves focus to the first invalid control of a form when its errors
 * change, so a screen reader announces the error.
 *
 * @param form The form.
 * @param errors The errors by field.
 */
export function useFocusFirstError(
  form: RefObject<HTMLFormElement | null>,
  errors: ICustomerServiceFieldErrors,
): void {
  useEffect(() => {
    const invalid = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    invalid?.focus();
  }, [form, errors]);
}
