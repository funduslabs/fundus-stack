import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "../../secrets/interfaces/IKeyRing.ts";
import type { IKeyManagementError } from "../interfaces/IKeyManagementError.ts";
import type { IDataKeys } from "../interfaces/IDataKeys.ts";
import type { ICreateDataKeysArgs } from "../interfaces/ICreateDataKeysArgs.ts";
import { insertDataKey } from "./insertDataKey.ts";
import { loadKeyRing } from "./loadKeyRing.ts";
import { rewrapDataKeys } from "./rewrapDataKeys.ts";

/**
 * Envelope encryption: a data key per owner encrypts its secrets and the
 * master key of `keyManagement` encrypts the data keys. Unwrapped keys are
 * cached in memory for `cacheTtlMs`.
 *
 * @param input - The key management, the store of wrapped keys and how long unwrapped keys stay cached.
 * @returns The data keys: key ring of an owner, rotation, rewrap and removal.
 */
export function createDataKeys(input: ICreateDataKeysArgs): IDataKeys {
  const cache = new Map<
    string,
    { readonly ring: Promise<IResult<IKeyRing, IKeyManagementError>>; readonly expiresAt: number }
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
