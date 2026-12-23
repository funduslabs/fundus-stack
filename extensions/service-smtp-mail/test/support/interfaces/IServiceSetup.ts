/** How one configuration of the service is set up: its Mailpit and its `smtp`. */
export interface IServiceSetup {
  /** The Mailpit it hands mails to. */
  readonly mailServer: "plain" | "auth" | "chaos";
  /** The entries of `smtp` besides `host`. */
  readonly smtp: Readonly<Record<string, unknown>>;
  /** Environment variables of the container, e.g. the password `smtp.password` refers to. */
  readonly environment?: Readonly<Record<string, string>>;
}
