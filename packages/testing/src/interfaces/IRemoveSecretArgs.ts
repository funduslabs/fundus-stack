/** One secret of the fake secret provider. */
export interface IRemoveSecretArgs {
  /** The tenant the secret belongs to. */
  readonly tenantId: string;
  /** The reference, e.g. `vault://kv/jira#token`. */
  readonly reference: string;
}
