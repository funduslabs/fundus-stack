import type { IWebhookDraft } from "./IWebhookDraft.ts";
import type { IWebhookFieldErrorState } from "./IWebhookFieldErrorState.ts";

/** Props of `CreateWebhookFields`. */
export interface ICreateWebhookFieldsProps {
  /** What the form holds. */
  readonly draft: IWebhookDraft;
  /** The field errors and the fields. */
  readonly fields: IWebhookFieldErrorState;
  /** Takes what the user typed. */
  readonly onChange: (draft: IWebhookDraft) => void;
}
