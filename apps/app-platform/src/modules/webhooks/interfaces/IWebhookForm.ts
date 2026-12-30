import type { FormEvent } from "react";
import type { IWebhookDraft } from "./IWebhookDraft.ts";
import type { IWebhookFieldErrorState } from "./IWebhookFieldErrorState.ts";
import type { IWebhookFieldErrors } from "./IWebhookFieldErrors.ts";

/** The state of the form that creates or changes a webhook. */
export interface IWebhookForm {
  /** What the form holds. */
  readonly draft: IWebhookDraft;
  /** What is wrong with the entries now; the fields decide when to show it. */
  readonly problems: IWebhookFieldErrors;
  /** What the platform refused, and the fields. */
  readonly fields: IWebhookFieldErrorState;
  /** Why the platform refused, when it points at no field. */
  readonly failure: string | undefined;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Takes what the user typed. */
  readonly handleChange: (draft: IWebhookDraft) => void;
  /** Checks the form and sends it. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
