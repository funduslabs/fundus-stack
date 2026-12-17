import type { RefObject } from "react";
import type { IWebhookFieldErrors } from "./IWebhookFieldErrors.ts";

/** The field errors of the webhook form and the fields that receive focus for them. */
export interface IWebhookFieldErrorState {
  /** The errors by field. */
  readonly errors: IWebhookFieldErrors;
  /** Shows errors and moves focus to the first invalid field. */
  readonly showErrors: (errors: IWebhookFieldErrors) => void;
  /** The endpoint URL field. */
  readonly urlInput: RefObject<HTMLInputElement | null>;
  /** The event types field. */
  readonly eventTypesInput: RefObject<HTMLTextAreaElement | null>;
}
