import type { IResult } from "@fundusstack/core";
import type { KeyRing } from "../../../interfaces/KeyRing.ts";
import type { KeyManagementError } from "../interfaces/KeyManagementError.ts";
import type { DataKeys } from "../interfaces/DataKeys.ts";
import type { DataKeysInput } from "../interfaces/DataKeysInput.ts";
import { insertDataKey } from "./insertDataKey.ts";
import { loadKeyRing } from "./loadKeyRing.ts";
import { rewrapDataKeys } from "./rewrapDataKeys.ts";

/**
 * Envelope encryption: a data key per owner encrypts its secrets and the
 * master key of `keyManagement` encrypts the data keys. Unwrapped keys are
 * cached in memory for `cacheTtlMs`.
 */
export function createDataKeys(input: DataKeysInput): DataKeys {
  const cache = new Map<
    string,
    { readonly ring: Promise<IResult<KeyRing, KeyManagementError>>; readonly expiresAt: number }
  >();
  return {
    keyRingOf: (owner) => {
      const cached = cache.get(owner);
      if (cached !== undefined && cached.expiresAt > Date.now()) return cached.ring;
      const ring = loadKeyRing(input, owner);
      cache.set(owner, { ring, expiresAt: Date.now() + input.cacheTtlMs });
      // A failed or rejected read is not cached, so the next call reads again.
      void ring.then(
        (read) => (read.isOk ? undefined : cache.delete(owner)),
        () => cache.delete(owner),
      );
      return ring;
    },
    rotate: async (owner) => {
      const versions = (await input.store.list(owner)).map((key) => key.version);
      const inserted = await insertDataKey(input, { owner, version: Math.max(0, ...versions) + 1 });
      cache.delete(owner);
      return inserted;
    },
    rewrap: (owners) => rewrapDataKeys(input, owners),
    remove: async (owner) => {
      await input.store.remove(owner);
      cache.delete(owner);
    },
  };
}
