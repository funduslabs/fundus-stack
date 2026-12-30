import type { ICustomerServiceForm } from "./ICustomerServiceForm.ts";

/** The state behind the settings form of a customer service. */
export interface IServiceFormState extends Pick<
  ICustomerServiceForm,
  "form" | "draft" | "problems" | "errors" | "failure" | "handleChange" | "reset"
> {
  /** Forgets why the platform refused the last changes. */
  readonly forgetRefusal: () => void;
  /** Shows why the platform refused the changes. */
  readonly refuse: (error: Error) => void;
}
