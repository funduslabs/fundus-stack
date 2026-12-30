import type { IWebhookInput } from "./IWebhookInput.ts";
import type { IWebhookFieldErrorState } from "./IWebhookFieldErrorState.ts";

/** Why the platform refused a new or changed webhook. */
export interface IWebhookRefusal {
  /** The refused fields. */
  readonly fields: IWebhookFieldErrorState;
  /** The reason, when it points at no field. */
  readonly failure: string | undefined;
  /** Takes the answer of the platform to what was sent. */
  readonly refuse: (error: unknown, input: IWebhookInput) => void;
  /** Forgets the last refusal. */
  readonly forget: () => void;
}
