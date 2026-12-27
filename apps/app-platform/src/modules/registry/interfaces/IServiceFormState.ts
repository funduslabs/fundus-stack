import type { ICustomerServiceFieldErrors } from "./ICustomerServiceFieldErrors.ts";
import type { ICustomerServiceForm } from "./ICustomerServiceForm.ts";

/** The state behind the settings form of a customer service. */
export interface IServiceFormState extends Pick<
  ICustomerServiceForm,
  "form" | "draft" | "errors" | "failure" | "handleChange" | "reset"
> {
  /** Shows these errors and no failure. */
  readonly showErrors: (errors: ICustomerServiceFieldErrors) => void;
  /** Shows why the platform refused the changes. */
  readonly refuse: (error: Error) => void;
}
