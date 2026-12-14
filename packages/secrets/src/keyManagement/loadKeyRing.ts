import { randomBytes } from "node:crypto";
import { createKeyRing } from "../createKeyRing.ts";
import type { KeyRing } from "../interfaces/KeyRing.ts";
import type { DataKeysInput } from "./interfaces/DataKeysInput.ts";
import type { StoredDataKey } from "./interfaces/StoredDataKey.ts";

/** Bytes of a data key (AES-256). */
const DATA_KEY_BYTES = 32;

/**
 * Reads and unwraps the data keys of an owner, creating the first one when
 * there is none. The active key is the newest one that every replica has
 * had time to read (twice the cache lifetime old), else the oldest.
 */
export async function loadKeyRing(input: DataKeysInput, owner: string): Promise<KeyRing> {
  let stored = await input.store.list(owner);
  if (stored.length === 0) {
    await insertDataKey(input, { owner, version: 1 });
    stored = await input.store.list(owner);
  }
  const ordered = stored.toSorted((left, right) => left.version - right.version);
  const keys = await Promise.all(
    ordered.map(async ({ version, wrappedKey }) => {
      const key = await input.keyManagement.unwrapDataKey({ wrappedKey, owner });
      return [String(version), key.toString("base64")] as const;
    }),
  );
  const readEverywhere = Date.now() - 2 * input.cacheTtlMs;
  const active = ordered.findLast((key) => key.createdAt.getTime() <= readEverywhere) ?? ordered[0];
  return createKeyRing({ active: String(active?.version), keys: Object.fromEntries(keys) });
}

/** Creates, wraps and stores one new data key. */
export async function insertDataKey(
  input: DataKeysInput,
  key: Pick<StoredDataKey, "owner" | "version">,
): Promise<void> {
  const wrappedKey = await input.keyManagement.wrapDataKey({
    dataKey: randomBytes(DATA_KEY_BYTES),
    owner: key.owner,
  });
  await input.store.insert({ ...key, wrappedKey, createdAt: new Date() });
}
