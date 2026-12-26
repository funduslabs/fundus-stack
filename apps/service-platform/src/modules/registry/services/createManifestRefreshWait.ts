import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/platform-sdk/core";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { MANIFEST_RETRY_MAX_MS } from "../constants/MANIFEST_RETRY_MAX_MS.ts";
import { MANIFEST_RETRY_MS } from "../constants/MANIFEST_RETRY_MS.ts";
import { isFittingManifestServed } from "./isFittingManifestServed.ts";
import { listUnusedProducts } from "./listUnusedProducts.ts";

/**
 * The wait between two reads of the manifests: `durations.manifestRefresh`,
 * or less when a product that is off here serves a manifest that fits before
 * (`isFittingManifestServed`). So a replica that starts before a product, or
 * meets its old version while both are raised, has its manifest soon and not
 * only a refresh later. The first try comes
 * after `MANIFEST_RETRY_MS`; each further one waits twice as long, at most
 * `MANIFEST_RETRY_MAX_MS`, also across refreshes, until no product is
 * off.
 *
 * @returns The wait, which ends early when its signal is aborted.
 */
export function createManifestRefreshWait(): (signal: AbortSignal) => Promise<void> {
  let retryMs = MANIFEST_RETRY_MS;
  return async (signal) => {
    const refreshAt = Date.now() + usePlatformConfig().durations.manifestRefresh;
    if (listUnusedProducts().length === 0) retryMs = MANIFEST_RETRY_MS;
    while (!signal.aborted && Date.now() + retryMs < refreshAt) {
      // Shutdown aborts the wait; the loop then ends.
      await attempt(() => sleep(retryMs, undefined, { signal }));
      retryMs = Math.min(retryMs * 2, MANIFEST_RETRY_MAX_MS);
      if (!signal.aborted && (await isFittingManifestServed())) return;
    }
    await attempt(() => sleep(Math.max(refreshAt - Date.now(), 0), undefined, { signal }));
  };
}
