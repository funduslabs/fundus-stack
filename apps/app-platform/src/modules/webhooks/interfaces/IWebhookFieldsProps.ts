import type { IWebhookDraft } from "./IWebhookDraft.ts";
import type { IWebhookFieldErrorState } from "./IWebhookFieldErrorState.ts";
import type { IWebhookFieldErrors } from "./IWebhookFieldErrors.ts";

/** Props of `WebhookFields`. */
export interface IWebhookFieldsProps {
  /** What the form holds. */
  readonly draft: IWebhookDraft;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: IWebhookFieldErrors;
  /** What the platform refused, and the fields. */
  readonly fields: IWebhookFieldErrorState;
  /** Takes what the user typed. */
  readonly onChange: (draft: IWebhookDraft) => void;
}
