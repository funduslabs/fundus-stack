import { createHash } from "node:crypto";
import { attempt, type ILogger } from "@fundusstack/platform-sdk/core";
import { Valkey } from "iovalkey";
import type { IModuleFileCache } from "../../../interfaces/IModuleFileCache.ts";
import type { IModuleFileKey } from "../../../interfaces/IModuleFileKey.ts";
import { MODULE_FILE_CACHE } from "../constants/MODULE_FILE_CACHE.ts";

/**
 * Creates the cache of the module proxy in the installation's Valkey. A file
 * lives in a hash under the tenant, the module and the SHA-256 of its path,
 * so a file served to one tenant is never found for another, nor for another
 * module of the same tenant. A Valkey that does not answer is a miss: the
 * file is fetched from the module's server. Without `valkey.url` nothing is
 * cached.
 *
 * @param input - The URL of Valkey and the logger.
 * @returns The cache.
 */
export function createModuleFileCache(input: {
  readonly url: string | undefined;
  readonly logger: ILogger;
}): IModuleFileCache {
  if (input.url === undefined) return { read: async () => undefined, write: async () => {}, close: () => {} };
  const valkey = new Valkey(input.url, {
    lazyConnect: true,
    connectTimeout: 2_000,
    commandTimeout: 2_000,
    maxRetriesPerRequest: 1,
  });
  valkey.on("error", (error: Error) => {
    input.logger.warn("valkey connection failed", { error });
  });
  return {
    read: async (key) => {
      const entry = await attempt(() => valkey.hgetallBuffer(keyOf(key)));
      if (!entry.isOk)
        input.logger.warn("a module file could not be read from the cache", { error: entry.error });
      const body = entry.isOk ? entry.value["body"] : undefined;
      if (body === undefined) return undefined;
      const etag = entry.isOk ? entry.value["etag"]?.toString("utf8") : undefined;
      return { body: new Uint8Array(body), ...(etag === undefined || etag === "" ? {} : { etag }) };
    },
    write: async (key, file) => {
      const name = keyOf(key);
      const written = await attempt(() =>
        valkey
          .multi()
          .hset(name, { body: Buffer.from(file.body), etag: file.etag ?? "" })
          .pexpire(name, MODULE_FILE_CACHE.lifetimeMs)
          .exec(),
      );
      if (!written.isOk) {
        input.logger.warn("a module file could not be written to the cache", { error: written.error });
      }
    },
    close: () => valkey.disconnect(),
  };
}

/** The Valkey key of a file: tenant, module and the hash of the path, which may be long. */
function keyOf(key: IModuleFileKey): string {
  const path = createHash("sha256").update(key.path, "utf8").digest("base64url");
  return `${MODULE_FILE_CACHE.keyPrefix}${key.tenantId}:${key.slug}:${path}`;
}
