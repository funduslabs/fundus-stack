/**
 * @file `@fundusstack/secrets` with the signatures it had before it returned
 * `IResult`: each returns the value or throws the error as a `FundusError`.
 * A bridge until service-platform handles the results itself (FUN-268).
 */
import { FundusError, type IError, type IResult } from "@fundusstack/core";
import {
  type DataKeys,
  type DecryptSecretInput,
  decryptSecret as decryptSecretResult,
  type EncryptSecretInput,
  encryptSecret as encryptSecretResult,
  type KeyRing,
} from "@fundusstack/secrets";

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

/** The value of a result, or its error thrown as a `FundusError`. */
export function orThrow<TValue>(result: IResult<TValue, IError>): TValue {
  if (result.isOk) return result.value;
  throw new FundusError(result.error.code, result.error.detail, { cause: result.error.cause });
}

/** `createDataKeys` of `@fundusstack/secrets`, throwing its errors. */
export function throwingDataKeys(dataKeys: DataKeys): ThrowingDataKeys {
  return {
    keyRingOf: async (owner) => orThrow(await dataKeys.keyRingOf(owner)),
    rotate: async (owner) => orThrow(await dataKeys.rotate(owner)),
    rewrap: async (owners) => orThrow(await dataKeys.rewrap(owners)),
    remove: (owner) => dataKeys.remove(owner),
  };
}

/** `encryptSecret` of `@fundusstack/secrets`, throwing its error. */
export function encryptSecret(input: EncryptSecretInput): string {
  return orThrow(encryptSecretResult(input));
}

/** `decryptSecret` of `@fundusstack/secrets`, throwing its error. */
export function decryptSecret(input: DecryptSecretInput): string {
  return orThrow(decryptSecretResult(input));
}
