import { type IResult, ok } from "@fundusstack/core";
import type { ICreateDataKeysArgs } from "../interfaces/ICreateDataKeysArgs.ts";
import type { IKeyManagementError } from "../interfaces/IKeyManagementError.ts";

/**
 * Wraps every data key of these owners that uses an older master key with
 * the current one and returns how many it changed.
 */
export async function rewrapDataKeys(
  input: ICreateDataKeysArgs,
  owners: readonly string[],
): Promise<IResult<number, IKeyManagementError>> {
  const { keyManagement, store } = input;
  let rewrapped = 0;
  for (const owner of owners) {
    for (const { version, wrappedKey } of await store.list(owner)) {
      const needed = await keyManagement.needsRewrap(wrappedKey);
      if (!needed.isOk) return needed;
      if (!needed.value) continue;
      const dataKey = await keyManagement.unwrapDataKey({ wrappedKey, owner });
      if (!dataKey.isOk) return dataKey;
      const to = await keyManagement.wrapDataKey({ dataKey: dataKey.value, owner });
      if (!to.isOk) return to;
      await store.replace({ owner, version, from: wrappedKey, to: to.value });
      rewrapped += 1;
    }
  }
  return ok(rewrapped);
}
