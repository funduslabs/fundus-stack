/** One notification of one user; another user's is missing. */
export interface INotificationKey {
  /** The receiver, the signed-in user. */
  readonly userId: string;
  /** Id of the notification. */
  readonly notificationId: string;
}
