import type { ILogger } from "@fundusstack/core";
import { EXCHANGE_CACHE_MS, exchangeKeysOf } from "@fundusstack/server";
import { Valkey } from "iovalkey";
import type { IExchangeCache } from "./interfaces/IExchangeCache.ts";

/**
 * Creates the cache of the credential exchange. An entry lives in the hash of
 * its credential, one field per kind, host and receiver, so a JWT is never
 * used for another of them. The authorisation server deletes the hash and
 * refuses the credential when it revokes it. A Valkey that does not answer is
 * a miss: the platform is asked, which decides anyway. Without `valkey.url`
 * nothing is cached, and no revocation is seen: an event stream then ends
 * only when the platform ends it.
 */
export function createExchangeCache(input: {
  readonly url: string | undefined;
  readonly logger: ILogger;
}): IExchangeCache {
  if (input.url === undefined) {
    return {
      read: async () => undefined,
      write: async () => {},
      isRevoked: async () => false,
      close: () => {},
    };
  }
  const valkey = new Valkey(input.url, {
    lazyConnect: true,
    connectTimeout: 2_000,
    commandTimeout: 500,
    maxRetriesPerRequest: 1,
  });
  valkey.on("error", (error: Error) => {
    input.logger.warn("valkey connection failed", { error });
  });
  return {
    read: async ({ credentialHash, field }) => {
      const keys = exchangeKeysOf(credentialHash);
      try {
        const [revoked, entry] =
          (await valkey.pipeline().exists(keys.revoked).hget(keys.cache, field).exec()) ?? [];
        if (revoked?.[0] !== null || revoked[1] !== 0 || typeof entry?.[1] !== "string") return undefined;
        const [endsAt, token] = entry[1].split(" ");
        return Number(endsAt) > Date.now() ? token : undefined;
      } catch (error) {
        input.logger.warn("the exchange cache could not be read", { error });
        return undefined;
      }
    },
    write: async ({ credentialHash, field, token, lifetimeMs }) => {
      if (lifetimeMs <= 0) return;
      const keys = exchangeKeysOf(credentialHash);
      try {
        await valkey
          .pipeline()
          .hset(keys.cache, field, `${Date.now() + lifetimeMs} ${token}`)
          .pexpire(keys.cache, EXCHANGE_CACHE_MS)
          .exec();
      } catch (error) {
        input.logger.warn("the exchange cache could not be written", { error });
      }
    },
    isRevoked: async (credentialHash) => {
      try {
        return (await valkey.exists(exchangeKeysOf(credentialHash).revoked)) !== 0;
      } catch (error) {
        input.logger.warn("the revocations of exchanged credentials could not be read", { error });
        return true;
      }
    },
    close: () => valkey.disconnect(),
  };
}
