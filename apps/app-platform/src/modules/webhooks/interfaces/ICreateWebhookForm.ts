import type { IWebhookForm } from "./IWebhookForm.ts";

/** The state of the form that creates a webhook. */
export interface ICreateWebhookForm extends IWebhookForm {
  /** Empties the form. */
  readonly reset: () => void;
}
