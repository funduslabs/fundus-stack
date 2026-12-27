import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "../../secrets/interfaces/IKeyRing.ts";
import type { IKeyManagementError } from "./IKeyManagementError.ts";

/**
 * One data key per owner, made by `createDataKeys`. An owner is a tenant id,
 * or `installationKeyOwner` for secrets that belong to no tenant.
 */
export interface IDataKeys {
  /**
   * The data keys of an owner as a key ring for `encryptSecret` and
   * `decryptSecret`; the first key is created on first use. Get it before a
   * database transaction: reading the store may need a connection of its own.
   */
  keyRingOf(owner: string): Promise<IResult<IKeyRing, IKeyManagementError>>;
  /**
   * Adds a new data key for an owner. Every replica decrypts with it after at
   * most `cacheTtlMs` and encrypts with it after twice that, then
   * `reEncryptSecret` moves stored secrets to it.
   */
  rotate(owner: string): Promise<IResult<void, IKeyManagementError>>;
  /** After a master key rotation: wraps the data keys of these owners again. No secret is encrypted again. */
  rewrap(owners: readonly string[]): Promise<IResult<number, IKeyManagementError>>;
  /**
   * Deletes the data keys of an owner, for the final deletion of a tenant:
   * its secrets cannot be decrypted any more, also in backups of the secrets.
   * Other replicas may hold the key in memory for up to `cacheTtlMs`.
   */
  remove(owner: string): Promise<void>;
}
