/** What `startFakeSecretProvider` holds at its start. */
export interface IStartFakeSecretProviderArgs {
  /** The secrets by tenant id and reference. Default: none. */
  readonly secrets?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}
