import type { RefObject } from "react";
import type { IWebhookFieldErrors } from "./IWebhookFieldErrors.ts";

/** The field errors of the webhook form and the form whose fields receive focus for them. */
export interface IWebhookFieldErrorState {
  /** The errors by field. */
  readonly errors: IWebhookFieldErrors;
  /** Shows errors and moves focus to the first invalid field. */
  readonly showErrors: (errors: IWebhookFieldErrors) => void;
  /** The form, whose first invalid field gets the focus. */
  readonly form: RefObject<HTMLFormElement | null>;
}
