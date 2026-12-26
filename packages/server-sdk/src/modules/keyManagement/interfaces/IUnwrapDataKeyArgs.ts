/** What `KeyManagement.unwrapDataKey` decrypts. */
export interface IUnwrapDataKeyArgs {
  /** A wrapped key made by `wrapDataKey`. */
  readonly wrappedKey: string;
  /** The owner it was wrapped for. */
  readonly owner: string;
}
