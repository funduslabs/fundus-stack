import type { IWebhookSecret } from "@fundusstack/platform-sdk";
import type { ICreateWebhookInput } from "./ICreateWebhookInput.ts";

/** The arguments of `useCreateWebhook`. */
export interface IUseCreateWebhookArgs {
  /** Gets the created subscription and its secret, shown only once. */
  readonly onCreated: (created: IWebhookSecret) => void;
  /** Gets why the platform refused, and what was sent. */
  readonly onError: (error: Error, input: ICreateWebhookInput) => void;
}
