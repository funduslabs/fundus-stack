/** What `startFakeSecretSource` holds at its start. */
export interface IStartFakeSecretSourceArgs {
  /**
   * The secrets by tenant id and full path, the last segment being the name,
   * such as `{ [tenantId]: { "/payments/db/DB_PASSWORD": "s3cret" } }`.
   * Default: none.
   */
  readonly secrets?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}
