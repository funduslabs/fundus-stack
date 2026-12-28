import type { IWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";

/** The menu of the rows of the webhooks, with the secret a rotation answers. */
export interface IWebhookRowActions extends IRowActions<IWebhookSubscription> {
  /** The new secret of a rotation, until the user is done with it. */
  readonly secret: string | undefined;
  /** Forgets the secret. */
  readonly forgetSecret: () => void;
}
