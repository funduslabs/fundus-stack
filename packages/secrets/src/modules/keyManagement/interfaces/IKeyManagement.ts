import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IKeyManagementError } from "./IKeyManagementError.ts";
import type { IUnwrapDataKeyArgs } from "./IUnwrapDataKeyArgs.ts";
import type { IWrapDataKeyArgs } from "./IWrapDataKeyArgs.ts";

/**
 * Keeps the master key and encrypts the data keys with it. The master key
 * never leaves it; what comes out of `wrapDataKey` is safe to store.
 */
export interface IKeyManagement {
  /** Encrypts a data key with the current master key, bound to its owner. */
  wrapDataKey(input: IWrapDataKeyArgs): Promise<IResult<string, IKeyManagementError>>;
  /** Decrypts a wrapped data key; it fails for another owner than it was wrapped for. */
  unwrapDataKey(input: IUnwrapDataKeyArgs): Promise<IResult<Buffer, IKeyManagementError>>;
  /** Whether a wrapped data key uses a master key older than the current one. */
  needsRewrap(wrappedKey: string): Promise<IResult<boolean, IKeyManagementError>>;
}
