import type { IWebhookSecret } from "@fundusstack/platform-sdk";
import type { RefObject } from "react";

/** Props of `CreateWebhookDialog`. */
export interface ICreateWebhookDialogProps {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Called when the dialog wants to open or close. */
  readonly onOpenChange: (open: boolean) => void;
  /** Gets the created subscription and its secret, shown only once. */
  readonly onCreated: (created: IWebhookSecret) => void;
  /** The control focus goes back to when the form is dismissed. */
  readonly returnFocusTo?: RefObject<HTMLElement | null>;
}
