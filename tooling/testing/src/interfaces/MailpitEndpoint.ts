/**
 * How to reach the Mailpit container of the test run.
 */
export interface MailpitEndpoint {
  /** Host of the SMTP server the service sends mail to. */
  readonly smtpHost: string;
  /** Mapped SMTP port. */
  readonly smtpPort: number;
  /** Base URL of the Mailpit HTTP API, where the steps read mail. */
  readonly apiUrl: string;
}
