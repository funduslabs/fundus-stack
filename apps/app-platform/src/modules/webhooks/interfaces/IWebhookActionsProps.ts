import type { RefObject } from "react";
import type { IWebhookConfirm } from "./IWebhookConfirm.ts";
import type { IWebhookSubscriptionProps } from "./IWebhookSubscriptionProps.ts";

/** Props of `WebhookActions`. */
export interface IWebhookActionsProps extends IWebhookSubscriptionProps {
  /** Whether changes wait until the subscription was read again. */
  readonly isRefreshing: boolean;
  /** Whether enabling or disabling is on its way. */
  readonly isTogglePending: boolean;
  /** The button that rotates the secret, where focus returns after the new secret. */
  readonly rotateButton: RefObject<HTMLButtonElement | null>;
  /** Enables or disables the subscription. */
  readonly onToggle: () => void;
  /** Asks to confirm a rotation or a deletion, opened by `opener`. */
  readonly onAsk: (confirm: IWebhookConfirm, opener: HTMLElement) => void;
}
