import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import type { RefObject } from "react";

/** Props of `EditWebhookDialog`. */
export interface IEditWebhookDialogProps {
  /**
   * The subscription as it was when the dialog opened. A later version must
   * not take its place, or saving would overwrite a change nobody saw here.
   */
  readonly subscription: IVersionedWebhookSubscription;
  /** Closes the dialog. */
  readonly onClose: () => void;
  /** The control focus goes back to; without it the one that had the focus before. */
  readonly returnFocusTo?: RefObject<HTMLElement | null>;
}
