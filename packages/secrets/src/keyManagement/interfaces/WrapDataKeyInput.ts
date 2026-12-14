/** What `KeyManagement.wrapDataKey` encrypts. */
export interface WrapDataKeyInput {
  /** The plain data key, 32 bytes. */
  readonly dataKey: Buffer;
  /** Whose key it is: a tenant id or `installationKeyOwner`. */
  readonly owner: string;
}
