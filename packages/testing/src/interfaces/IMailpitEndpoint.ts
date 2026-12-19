/**
 * How to reach the Mailpit container of the test run.
 */
export interface IMailpitEndpoint {
  /** Host of the SMTP server the service sends mail to. */
  readonly smtpHost: string;
  /** Mapped SMTP port. */
  readonly smtpPort: number;
  /** SMTP host and port on the run's network, when Mailpit was started on one. */
  readonly network?: { readonly smtpHost: string; readonly smtpPort: number };
  /** Base URL of the Mailpit HTTP API, where the steps read mail. */
  readonly apiUrl: string;
}
