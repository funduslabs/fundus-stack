import { attempt, attemptSync, type ILogger } from "@fundusstack/platform-sdk/core";
import { ADDRESS_AUTHORITY_CACHE_MS, addressAuthorityKeysOf } from "@fundusstack/server-sdk/http";
import { Valkey } from "iovalkey";
import { addressAuthorityAnswerSchema } from "../schemas/addressAuthorityAnswerSchema.ts";
import type { IAddressAuthorityAnswer } from "./interfaces/IAddressAuthorityAnswer.ts";
import type { IAddressAuthorityCache } from "./interfaces/IAddressAuthorityCache.ts";

/**
 * Creates the cache of the certificate authorities of addresses, shared by
 * every replica. An answer, also that there is no authority, is kept per
 * tenant and origin for `ADDRESS_AUTHORITY_CACHE_MS` from the moment it was
 * asked for. When an entry of the tenant changes, `service-platform` sets a
 * marker before it commits; while it stands nothing cached is used, and it
 * outlives every answer from before the change. A Valkey that does not
 * answer is a miss: the platform is asked. Without `valkey.url` nothing is
 * cached.
 *
 * @param input - The address of the Valkey (`valkey.url`), if any, and the logger for failed reads and writes.
 * @returns The cache; one that keeps nothing without a Valkey.
 */
export function createAddressAuthorityCache(input: {
  readonly url: string | undefined;
  readonly logger: ILogger;
}): IAddressAuthorityCache {
  const { url, logger } = input;
  if (url === undefined) return { read: async () => undefined, write: async () => {}, close: () => {} };
  const valkey = new Valkey(url, {
    lazyConnect: true,
    connectTimeout: 2_000,
    commandTimeout: 500,
    maxRetriesPerRequest: 1,
  });
  valkey.on("error", (error: Error) => {
    logger.warn("valkey connection failed", { error });
  });
  return {
    read: async ({ tenantId, origin }) => {
      const keys = addressAuthorityKeysOf({ tenantId });
      const found = await attempt(() => valkey.mget(keys.changed, keys.cacheOf(origin)));
      if (!found.isOk) {
        logger.warn("the cache of certificate authorities could not be read", { error: found.error });
        return undefined;
      }
      const [changed, cached] = found.value;
      return changed === null && typeof cached === "string" ? answerOf(cached) : undefined;
    },
    write: async ({ tenantId, origin }, { answer, askedAt }) => {
      const lifetimeMs = ADDRESS_AUTHORITY_CACHE_MS - (Date.now() - askedAt);
      if (lifetimeMs <= 0) return;
      const key = addressAuthorityKeysOf({ tenantId }).cacheOf(origin);
      const kept = await attempt(() => valkey.set(key, JSON.stringify(answer), "PX", lifetimeMs));
      if (kept.isOk) return;
      logger.warn("the cache of certificate authorities could not be written", { error: kept.error });
    },
    close: () => valkey.disconnect(),
  };
}

/** The answer a cached text holds; `undefined` when it holds none. */
function answerOf(text: string): IAddressAuthorityAnswer | undefined {
  const json = attemptSync<unknown>(() => JSON.parse(text));
  return json.isOk ? addressAuthorityAnswerSchema.safeParse(json.value).data : undefined;
}
