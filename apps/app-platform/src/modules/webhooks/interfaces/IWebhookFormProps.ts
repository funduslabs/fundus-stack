import type { ReactNode } from "react";
import type { IWebhookForm } from "./IWebhookForm.ts";

/** Props of `WebhookForm`. */
export interface IWebhookFormProps {
  /** The state of the form. */
  readonly form: IWebhookForm;
  /** The title of the dialog. */
  readonly title: ReactNode;
  /** What the form does. */
  readonly description: ReactNode;
  /** The label of the button that sends the form. */
  readonly submit: ReactNode;
  /** The title of a refusal that points at no field. */
  readonly failureTitle: ReactNode;
  /** Dismisses the form. */
  readonly onCancel: () => void;
}
