/** One authenticated, well-formed request the fake secret provider received. */
export interface IFakeSecretResolution {
  /** The tenant of the caller's credential. */
  readonly tenantId: string;
  /** The reference of the secret asked for, e.g. `vault://kv/jira#token`. */
  readonly reference: string;
}
