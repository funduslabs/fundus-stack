import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "../interfaces/IKeyRing.ts";

/**
 * The key bytes of every key ring, kept outside the key ring object so it
 * can be logged or serialised without revealing a key.
 */
export const useKeyMaterial: IMemoized<WeakMap<IKeyRing, ReadonlyMap<string, Buffer>>> = memoize(
  () => new WeakMap(),
);
