import type { RefObject } from "react";

/** Props of `WebhookSecretDialog`. */
export interface IWebhookSecretDialogProps {
  /** The new secret; the dialog is open while there is one. */
  readonly secret: string | undefined;
  /** Called when the user is done with the secret. */
  readonly onDone: () => void;
  /** The control focus goes back to on closing; the page's default otherwise. */
  readonly returnFocusTo?: RefObject<HTMLElement | null>;
}
