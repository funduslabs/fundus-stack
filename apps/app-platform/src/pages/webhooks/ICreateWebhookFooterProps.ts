/** Props of `CreateWebhookFooter`. */
export interface ICreateWebhookFooterProps {
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Dismisses the form. */
  readonly onCancel: () => void;
}
