/** A compare-and-set of one wrapped key, for master key rotation. */
export interface ReplaceWrappedKeyInput {
  /** Owner of the key. */
  readonly owner: string;
  /** Version of the key. */
  readonly version: number;
  /** The wrapped key that was read; nothing changes when the row holds another one. */
  readonly from: string;
  /** The same data key, wrapped with the current master key. */
  readonly to: string;
}
