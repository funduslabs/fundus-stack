/**
 * An authorization code that was exchanged.
 */
export interface IConsumeAuthorizationCodeArgs {
  /** Id of the code. */
  readonly codeId: string;
  /** When. */
  readonly at: Date;
}
