/** A wrapped data key as a service stores it. */
export interface IStoredDataKey {
  /** Whose key it is: a tenant id or `installationKeyOwner`. */
  readonly owner: string;
  /** 1 for the first key of an owner, then one more for every rotation. */
  readonly version: number;
  /** The data key, encrypted with the master key. */
  readonly wrappedKey: string;
  /** When it was created. */
  readonly createdAt: Date;
}
