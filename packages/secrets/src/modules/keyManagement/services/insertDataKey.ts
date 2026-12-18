import { randomBytes } from "node:crypto";
import { type IResult, ok } from "@fundusstack/core";
import type { DataKeysInput } from "../interfaces/DataKeysInput.ts";
import type { KeyManagementError } from "../interfaces/KeyManagementError.ts";
import type { StoredDataKey } from "../interfaces/StoredDataKey.ts";

/** Bytes of a data key (AES-256). */
const DATA_KEY_BYTES = 32;

/** Creates, wraps and stores one new data key. */
export async function insertDataKey(
  input: DataKeysInput,
  key: Pick<StoredDataKey, "owner" | "version">,
): Promise<IResult<void, KeyManagementError>> {
  const wrappedKey = await input.keyManagement.wrapDataKey({
    dataKey: randomBytes(DATA_KEY_BYTES),
    owner: key.owner,
  });
  if (!wrappedKey.isOk) return wrappedKey;
  await input.store.insert({ ...key, wrappedKey: wrappedKey.value, createdAt: new Date() });
  return ok(undefined);
}
