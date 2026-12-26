import type { IServiceContainer } from "@fundusstack/testing-sdk/environment";

/** One configuration of the SMTP mail service, running from the image of the run. */
export interface IRunningService {
  /** The name of the configuration (`plain`, `wrong-password`, …). */
  readonly name: string;
  /** The URL of the mail service as the platform is configured with it: `http://127.0.0.1:<port>/api/smtp-mail/v1`. */
  readonly url: string;
  /** The container. */
  readonly service: IServiceContainer;
}
