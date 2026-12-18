import type { IResult } from "@fundusstack/core";
import { createKeyRing } from "../../../services/createKeyRing.ts";
import type { KeyRing } from "../../../interfaces/KeyRing.ts";
import type { DataKeysInput } from "../interfaces/DataKeysInput.ts";
import type { KeyManagementError } from "../interfaces/KeyManagementError.ts";
import { insertDataKey } from "./insertDataKey.ts";

/**
 * Reads and unwraps the data keys of an owner, creating the first one when
 * there is none. The active key is the newest one that every replica has
 * had time to read (twice the cache lifetime old), else the oldest.
 */
export async function loadKeyRing(
  input: DataKeysInput,
  owner: string,
): Promise<IResult<KeyRing, KeyManagementError>> {
  let stored = await input.store.list(owner);
  if (stored.length === 0) {
    const inserted = await insertDataKey(input, { owner, version: 1 });
    if (!inserted.isOk) return inserted;
    stored = await input.store.list(owner);
  }
  const ordered = stored.toSorted((left, right) => left.version - right.version);
  const unwrapped = await Promise.all(
    ordered.map(({ wrappedKey }) => input.keyManagement.unwrapDataKey({ wrappedKey, owner })),
  );
  const keys: [string, string][] = [];
  for (const [index, key] of unwrapped.entries()) {
    if (!key.isOk) return key;
    keys.push([String(ordered[index]?.version), key.value.toString("base64")]);
  }
  const readEverywhere = Date.now() - 2 * input.cacheTtlMs;
  const active = ordered.findLast((key) => key.createdAt.getTime() <= readEverywhere) ?? ordered[0];
  return createKeyRing({ active: String(active?.version), keys: Object.fromEntries(keys) });
}
