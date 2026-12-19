import type { ISigningKeyCache } from "../interfaces/ISigningKeyCache.ts";
import type { ISigningKeyRead } from "../interfaces/ISigningKeyRead.ts";

/**
 * An empty cache of signing keys, filled at the first JWT.
 *
 * @returns The cache, with no read yet and no private keys.
 */
export function createSigningKeyCache(): ISigningKeyCache {
  let last: ISigningKeyRead | undefined;
  return {
    read: () => last,
    write: (read) => {
      last = read;
    },
    privateKeys: new Map(),
  };
}
