import type { ILogger } from "@fundusstack/platform-sdk/core";
import { EXCHANGE_CACHE_MS, exchangeKeysOf } from "@fundusstack/server-sdk/http";
import { Valkey } from "iovalkey";
import type { IExchangeCache } from "./interfaces/IExchangeCache.ts";
import type { IExchangeCacheContext } from "./interfaces/IExchangeCacheContext.ts";

/**
 * Creates the cache of the credential exchange. An entry lives in the hash of
 * its credential, one field per kind, host and receiver, so a JWT is never
 * used for another of them. The authorisation server deletes the hash and
 * refuses the credential when it revokes it. A Valkey that does not answer is
 * a miss: the platform is asked, which decides anyway. Without `valkey.url`
 * nothing is cached, and no revocation is seen: an event stream then ends
 * only when the platform ends it.
 *
 * @param input - The address of the Valkey (`valkey.url`), if any, and the logger for failed reads and writes.
 * @returns The cache; one that keeps nothing and sees no revocation without a Valkey.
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
  const context: IExchangeCacheContext = { valkey, logger: input.logger };
  return {
    read: (entry) => readEntry(context, entry),
    write: (entry) => writeEntry(context, entry),
    isRevoked: (credentialHash) => isRevokedIn(context, credentialHash),
    close: () => valkey.disconnect(),
  };
}

/** The JWT cached for a credential, unless it ended or the credential was revoked; a failed read is a miss. */
async function readEntry(
  context: IExchangeCacheContext,
  entry: Parameters<IExchangeCache["read"]>[0],
): Promise<string | undefined> {
  const keys = exchangeKeysOf(entry.credentialHash);
  try {
    const [revoked, cached] =
      (await context.valkey.pipeline().exists(keys.revoked).hget(keys.cache, entry.field).exec()) ?? [];
    if (revoked?.[0] !== null || revoked[1] !== 0 || typeof cached?.[1] !== "string") return undefined;
    const [endsAt, token] = cached[1].split(" ");
    return Number(endsAt) > Date.now() ? token : undefined;
  } catch (error) {
    context.logger.warn("the exchange cache could not be read", { error });
    return undefined;
  }
}

/** Keeps a JWT for `lifetimeMs`; a failed write is logged. */
async function writeEntry(
  context: IExchangeCacheContext,
  entry: Parameters<IExchangeCache["write"]>[0],
): Promise<void> {
  if (entry.lifetimeMs <= 0) return;
  const keys = exchangeKeysOf(entry.credentialHash);
  try {
    await context.valkey
      .pipeline()
      .hset(keys.cache, entry.field, `${Date.now() + entry.lifetimeMs} ${entry.token}`)
      .pexpire(keys.cache, EXCHANGE_CACHE_MS)
      .exec();
  } catch (error) {
    context.logger.warn("the exchange cache could not be written", { error });
  }
}

/** Whether the credential of this hash was revoked; a Valkey that does not answer counts as revoked. */
async function isRevokedIn(context: IExchangeCacheContext, credentialHash: string): Promise<boolean> {
  try {
    return (await context.valkey.exists(exchangeKeysOf(credentialHash).revoked)) !== 0;
  } catch (error) {
    context.logger.warn("the revocations of exchanged credentials could not be read", { error });
    return true;
  }
}
