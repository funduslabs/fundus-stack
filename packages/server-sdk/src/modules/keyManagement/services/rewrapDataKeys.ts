import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ICreateDataKeysArgs } from "../interfaces/ICreateDataKeysArgs.ts";
import type { IKeyManagementError } from "../interfaces/IKeyManagementError.ts";
import type { IStoredDataKey } from "../interfaces/IStoredDataKey.ts";

/**
 * Wraps every data key of these owners that uses an older master key with
 * the current one and returns how many it changed.
 *
 * @param input - The key management and the store of wrapped keys.
 * @param owners - The owners whose data keys are checked.
 * @returns The number of data keys that were wrapped again, or the first error.
 */
export async function rewrapDataKeys(
  input: ICreateDataKeysArgs,
  owners: readonly string[],
): Promise<IResult<number, IKeyManagementError>> {
  let rewrapped = 0;
  for (const owner of owners) {
    const changed = await rewrapOwner(input, owner);
    if (!changed.isOk) return changed;
    rewrapped += changed.value;
  }
  return ok(rewrapped);
}

/** Rewraps the data keys of one owner and returns how many it changed. */
async function rewrapOwner(
  input: ICreateDataKeysArgs,
  owner: string,
): Promise<IResult<number, IKeyManagementError>> {
  let rewrapped = 0;
  for (const storedKey of await input.store.list(owner)) {
    const changed = await rewrapDataKey(input, storedKey);
    if (!changed.isOk) return changed;
    if (changed.value) rewrapped += 1;
  }
  return ok(rewrapped);
}

/** Wraps one data key with the current master key if it uses an older one. */
async function rewrapDataKey(
  { keyManagement, store }: ICreateDataKeysArgs,
  { owner, version, wrappedKey }: IStoredDataKey,
): Promise<IResult<boolean, IKeyManagementError>> {
  const needed = await keyManagement.needsRewrap(wrappedKey);
  if (!needed.isOk || !needed.value) return needed;
  const dataKey = await keyManagement.unwrapDataKey({ wrappedKey, owner });
  if (!dataKey.isOk) return dataKey;
  const to = await keyManagement.wrapDataKey({ dataKey: dataKey.value, owner });
  if (!to.isOk) return to;
  await store.replace({ owner, version, from: wrappedKey, to: to.value });
  return ok(true);
}
