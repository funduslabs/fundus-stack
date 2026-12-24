import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/core";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { MANIFEST_RETRY_MAX_MS } from "../constants/MANIFEST_RETRY_MAX_MS.ts";
import { MANIFEST_RETRY_MS } from "../constants/MANIFEST_RETRY_MS.ts";
import { isMissingManifestServed } from "./isMissingManifestServed.ts";
import { listMissingProducts } from "./listMissingProducts.ts";

/**
 * The wait between two reads of the manifests: `durations.manifestRefresh`,
 * or less when a product that has no manifest here answers before
 * (`isMissingManifestServed`), so a replica that starts before a product
 * has its manifest soon and not only a refresh later. The first try comes
 * after `MANIFEST_RETRY_MS`; each further one waits twice as long, at most
 * `MANIFEST_RETRY_MAX_MS`, also across refreshes, until no product misses
 * its manifest.
 *
 * @returns The wait, which ends early when its signal is aborted.
 */
export function createManifestRefreshWait(): (signal: AbortSignal) => Promise<void> {
  let retryMs = MANIFEST_RETRY_MS;
  return async (signal) => {
    const refreshAt = Date.now() + usePlatformConfig().durations.manifestRefresh;
    if (listMissingProducts().length === 0) retryMs = MANIFEST_RETRY_MS;
    while (!signal.aborted && Date.now() + retryMs < refreshAt) {
      // Shutdown aborts the wait; the loop then ends.
      await attempt(() => sleep(retryMs, undefined, { signal }));
      retryMs = Math.min(retryMs * 2, MANIFEST_RETRY_MAX_MS);
      if (!signal.aborted && (await isMissingManifestServed())) return;
    }
    await attempt(() => sleep(Math.max(refreshAt - Date.now(), 0), undefined, { signal }));
  };
}
