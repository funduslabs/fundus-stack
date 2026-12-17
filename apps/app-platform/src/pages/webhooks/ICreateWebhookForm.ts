import type { FormEvent } from "react";
import type { IWebhookDraft } from "./IWebhookDraft.ts";
import type { IWebhookFieldErrorState } from "./IWebhookFieldErrorState.ts";

/** The state of the form that creates a webhook. */
export interface ICreateWebhookForm {
  /** What the form holds. */
  readonly draft: IWebhookDraft;
  /** The field errors and the fields. */
  readonly fields: IWebhookFieldErrorState;
  /** Why the platform refused, when it points at no field. */
  readonly failure: string | undefined;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Takes what the user typed. */
  readonly handleChange: (draft: IWebhookDraft) => void;
  /** Checks the form and sends it. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Empties the form. */
  readonly reset: () => void;
}
