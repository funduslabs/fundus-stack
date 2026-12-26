import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createDataKeys, createKeyManagement, type IDataKeys } from "@fundusstack/server-sdk/secrets";
import { createDataKeyStore } from "../repositories/createDataKeyStore.ts";
import { valueOrExit } from "../services/valueOrExit.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * The data keys that encrypt stored secrets, one per tenant and one of the
 * installation, wrapped by the key management of `platform.keyManagement`;
 * an invalid key management ends the process.
 */
export const useDataKeys: IMemoized<IDataKeys> = memoize(() => {
  const config = usePlatformConfig();
  return createDataKeys({
    keyManagement: valueOrExit(createKeyManagement(config.keyManagement)),
    store: createDataKeyStore({}),
    cacheTtlMs: config.durations.dataKeyCache,
  });
});
