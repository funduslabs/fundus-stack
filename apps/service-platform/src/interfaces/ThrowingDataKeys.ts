import type { KeyRing } from "@fundusstack/secrets";

/** The data keys of the platform, throwing their errors. */
export interface ThrowingDataKeys {
  /** The key ring of an owner (a tenant id or `installationKeyOwner`). */
  keyRingOf(owner: string): Promise<KeyRing>;
  /** Adds a new data key for an owner. */
  rotate(owner: string): Promise<void>;
  /** Wraps the data keys of these owners again after a master key rotation. */
  rewrap(owners: readonly string[]): Promise<number>;
  /** Removes every data key of an owner. */
  remove(owner: string): Promise<void>;
}
