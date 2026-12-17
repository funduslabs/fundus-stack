import type { IWebhookConfirm } from "./IWebhookConfirm.ts";

/** The confirmation of a rotation or deletion of a subscription. */
export interface IWebhookConfirmation {
  /** What the confirmation asks for; closed without. */
  readonly confirm: IWebhookConfirm | undefined;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Opens the confirmation for `confirm`, from the button `opener`. */
  readonly ask: (confirm: IWebhookConfirm, opener: HTMLElement) => void;
  /** Closes the confirmation. */
  readonly close: () => void;
  /** Runs what the confirmation asks for. */
  readonly run: () => void;
  /** Puts focus back on the button that opened the confirmation. */
  readonly onCloseAutoFocus: (event: Event) => void;
}
