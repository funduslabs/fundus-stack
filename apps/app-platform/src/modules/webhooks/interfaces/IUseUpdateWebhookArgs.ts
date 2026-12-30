import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IWebhookInput } from "./IWebhookInput.ts";

/** The arguments of `useUpdateWebhook`. */
export interface IUseUpdateWebhookArgs {
  /** The subscription the form was opened with. */
  readonly subscription: IVersionedWebhookSubscription;
  /** Called once the change is saved. */
  readonly onSaved: () => void;
  /** Gets why the platform refused, and what was entered. */
  readonly onError: (error: Error, input: IWebhookInput) => void;
}
