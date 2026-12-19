/**
 * A screen of the platform on the tenant origin.
 */
export interface IScreenUrlOfArgs {
  /** Its path (`oauth.signInPath`, `oauth.consentPath`). */
  readonly path: string;
  /** Its query parameters. */
  readonly parameters: Readonly<Record<string, string>>;
}
