/** Who reads their notifications, and in which language. */
export interface INotificationReader {
  /** The signed-in user. */
  readonly userId: string;
  /** Their language, else the organization's default. */
  readonly language: "en" | "de";
}
