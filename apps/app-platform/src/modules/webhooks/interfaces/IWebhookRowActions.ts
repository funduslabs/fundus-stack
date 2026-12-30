import type { IVersionedWebhookSubscription, IWebhookSubscription } from "@fundusstack/platform-sdk";
import type { IRowActions } from "../../../interfaces/IRowActions.ts";

/** The menu of the rows of the webhooks, with the webhook being edited and the secret a rotation answers. */
export interface IWebhookRowActions extends IRowActions<IWebhookSubscription> {
  /** The webhook whose form is open. */
  readonly editing: IVersionedWebhookSubscription | undefined;
  /** Closes the form. */
  readonly stopEditing: () => void;
  /** The new secret of a rotation, until the user is done with it. */
  readonly secret: string | undefined;
  /** Forgets the secret. */
  readonly forgetSecret: () => void;
}
