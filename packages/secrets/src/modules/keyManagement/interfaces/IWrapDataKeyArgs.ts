/** What `KeyManagement.wrapDataKey` encrypts. */
export interface IWrapDataKeyArgs {
  /** The plain data key, 32 bytes. */
  readonly dataKey: Buffer;
  /** Whose key it is: a tenant id or `installationKeyOwner`. */
  readonly owner: string;
}
