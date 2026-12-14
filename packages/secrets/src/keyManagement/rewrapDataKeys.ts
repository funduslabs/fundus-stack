import type { DataKeysInput } from "./interfaces/DataKeysInput.ts";

/**
 * Wraps every data key of these owners that uses an older master key with
 * the current one and returns how many it changed.
 */
export async function rewrapDataKeys(input: DataKeysInput, owners: readonly string[]): Promise<number> {
  const { keyManagement, store } = input;
  let rewrapped = 0;
  for (const owner of owners) {
    for (const { version, wrappedKey } of await store.list(owner)) {
      if (!(await keyManagement.needsRewrap(wrappedKey))) continue;
      const dataKey = await keyManagement.unwrapDataKey({ wrappedKey, owner });
      const to = await keyManagement.wrapDataKey({ dataKey, owner });
      await store.replace({ owner, version, from: wrappedKey, to });
      rewrapped += 1;
    }
  }
  return rewrapped;
}
