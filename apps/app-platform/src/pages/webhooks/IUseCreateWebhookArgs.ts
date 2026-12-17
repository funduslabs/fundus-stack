import type { WebhookSecret } from "@fundusstack/platform-sdk";
import type { ICreateWebhookInput } from "./ICreateWebhookInput.ts";

/** The arguments of `useCreateWebhook`. */
export interface IUseCreateWebhookArgs {
  /** Gets the created subscription and its secret, shown only once. */
  readonly onCreated: (created: WebhookSecret) => void;
  /** Gets why the platform refused, and what was sent. */
  readonly onError: (error: unknown, input: ICreateWebhookInput) => void;
}
