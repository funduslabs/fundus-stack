import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { SOURCE_CACHE_MAX_BYTES } from "../constants/SOURCE_CACHE_MAX_BYTES.ts";
import type { ICachedSourceValue } from "../interfaces/ICachedSourceValue.ts";
import type { ISourceValueCache } from "../interfaces/ISourceValueCache.ts";

/**
 * Creates the cache of values read from sources, in the memory of this
 * process only. It keeps a value for `durations.secretSourceStale` at most
 * and drops the oldest ones when it grows too large.
 *
 * @returns The empty cache.
 */
export function createSourceValueCache(): ISourceValueCache {
  // A `Map` keeps the order of insertion, so the oldest value is always the first.
  const values = new Map<string, ICachedSourceValue>();
  const sizes = { total: 0 };
  const remove = (key: string): void => {
    const known = values.get(key);
    if (known === undefined) return;
    sizes.total -= Buffer.byteLength(known.value);
    values.delete(key);
  };
  const sweep = (): void => {
    const oldest = Date.now() - usePlatformConfig().durations.secretSourceStale;
    for (const [key, { readAt }] of values) {
      if (readAt >= oldest && sizes.total <= SOURCE_CACHE_MAX_BYTES) return;
      remove(key);
    }
  };
  return {
    find: (key) => {
      sweep();
      return values.get(key);
    },
    store: (key, value) => {
      remove(key);
      values.set(key, { value, readAt: Date.now() });
      sizes.total += Buffer.byteLength(value);
      sweep();
    },
    remove,
  };
}
