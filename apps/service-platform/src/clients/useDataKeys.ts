import { type IMemoized, memoize } from "@fundusstack/core";
import { createDataKeys, createKeyManagement, type DataKeys } from "@fundusstack/secrets";
import { createDataKeyStore } from "../repositories/createDataKeyStore.ts";
import { valueOrExit } from "../services/valueOrExit.ts";
import { useDatabase } from "./useDatabase.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";
import { usePlatformOutbox } from "./usePlatformOutbox.ts";

/**
 * The data keys that encrypt stored secrets, one per tenant and one of the
 * installation, wrapped by the key management of `platform.keyManagement`;
 * an invalid key management ends the process.
 */
export const useDataKeys: IMemoized<DataKeys> = memoize(() => {
  const config = usePlatformConfig();
  return createDataKeys({
    keyManagement: valueOrExit(createKeyManagement(config.keyManagement)),
    store: createDataKeyStore({ database: useDatabase(), outbox: usePlatformOutbox() }),
    cacheTtlMs: config.durations.dataKeyCache,
  });
});
