/** Props of {@link NotificationsFailed}. */
export interface INotificationsFailedProps {
  /** Why the notifications could not be read. */
  readonly error: unknown;
  /** Reads them again. */
  readonly onRetry: () => void;
}
