import type { IResult } from "@fundusstack/core";
import type { KeyManagementError } from "./KeyManagementError.ts";
import type { UnwrapDataKeyInput } from "./UnwrapDataKeyInput.ts";
import type { WrapDataKeyInput } from "./WrapDataKeyInput.ts";

/**
 * Keeps the master key and encrypts the data keys with it. The master key
 * never leaves it; what comes out of `wrapDataKey` is safe to store.
 */
export interface KeyManagement {
  /** Encrypts a data key with the current master key, bound to its owner. */
  wrapDataKey(input: WrapDataKeyInput): Promise<IResult<string, KeyManagementError>>;
  /** Decrypts a wrapped data key; it fails for another owner than it was wrapped for. */
  unwrapDataKey(input: UnwrapDataKeyInput): Promise<IResult<Buffer, KeyManagementError>>;
  /** Whether a wrapped data key uses a master key older than the current one. */
  needsRewrap(wrappedKey: string): Promise<IResult<boolean, KeyManagementError>>;
}
