import { randomBytes } from "node:crypto";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ICreateDataKeysArgs } from "../interfaces/ICreateDataKeysArgs.ts";
import type { IKeyManagementError } from "../interfaces/IKeyManagementError.ts";
import type { IStoredDataKey } from "../interfaces/IStoredDataKey.ts";

/** Bytes of a data key (AES-256). */
const DATA_KEY_BYTES = 32;

/**
 * Creates, wraps and stores one new data key.
 *
 * @param input - The key management and the store to wrap and store the key with.
 * @param key - The owner and the version number the new key gets.
 * @returns Nothing, or the error of wrapping the key.
 */
export async function insertDataKey(
  input: ICreateDataKeysArgs,
  key: Pick<IStoredDataKey, "owner" | "version">,
): Promise<IResult<void, IKeyManagementError>> {
  const wrappedKey = await input.keyManagement.wrapDataKey({
    dataKey: randomBytes(DATA_KEY_BYTES),
    owner: key.owner,
  });
  if (!wrappedKey.isOk) return wrappedKey;
  await input.store.insert({ ...key, wrappedKey: wrappedKey.value, createdAt: new Date() });
  return ok(undefined);
}
