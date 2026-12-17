import type { ICreateWebhookInput } from "./ICreateWebhookInput.ts";

/** Creates a webhook subscription, one at a time. */
export interface ICreateWebhook {
  /** Sends the subscription. */
  readonly run: (input: ICreateWebhookInput) => Promise<void>;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
}
