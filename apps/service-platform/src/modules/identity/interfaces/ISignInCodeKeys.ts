/** The Valkey keys of the codes of one lane (`signInCodeKeysOf`). */
export interface ISignInCodeKeys {
  /** The times of the mails of the last day. */
  readonly mails: string;
  /** The hash of the code that is out; empty once it was used. */
  readonly code: string;
}
