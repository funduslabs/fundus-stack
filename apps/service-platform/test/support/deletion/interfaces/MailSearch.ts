/** Which mails a step looks for. */
export interface MailSearch {
  /** The recipient. */
  readonly to: string;
  /** The exact subject. */
  readonly subject: string;
  /** Text the mail contains. */
  readonly text: string;
}
