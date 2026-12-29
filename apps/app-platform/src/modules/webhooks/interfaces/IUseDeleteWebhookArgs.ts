/** The arguments of `useDeleteWebhook`. */
export interface IUseDeleteWebhookArgs {
  /** Closes the confirmation once the platform answered. */
  readonly onSettled?: () => void;
  /** Reports a failure. */
  readonly onError: (error: Error) => void;
}
