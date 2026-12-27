import { attempt } from "@fundusstack/platform-sdk/core";
import { startPollingWorker } from "@fundusstack/server-sdk/events";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IBackgroundWorker } from "../../../interfaces/IBackgroundWorker.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { IClaimedManifest } from "../interfaces/IClaimedManifest.ts";
import type { IManifestWorkerArgs } from "../interfaces/IManifestWorkerArgs.ts";
import { claimDueManifests } from "../repositories/claimDueManifests.ts";
import { readCustomerManifest } from "./readCustomerManifest.ts";
import { recordManifestReading } from "./recordManifestReading.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/** How many manifests one replica reads at the same time. */
const CONCURRENT_READINGS = 16;

/** The longest wait between two rounds, so a new registration is read soon. */
const MAX_POLL_MS = 5000;

/**
 * Starts this replica's worker that reads the manifests of the customer
 * services of every tenant (`Customer services.md`, Example (3) and (5)):
 * right after a registration or a change of URL or authority, then every
 * `durations.manifestRefresh`. Each round claims as many due services as
 * there is room for beside the readings still running
 * (`claimDueManifests`) and starts their readings without waiting for them,
 * so a slow or failing service delays neither the others nor the start of
 * the service; each reading ends after `durations.manifestTimeout`. Every
 * replica runs one; the claim keeps them from reading the same service.
 *
 * @param context - The context of the work, whose logger the worker uses.
 * @param input - The writes of access that a new manifest's permissions need.
 * @returns The running worker, which the caller stops on shutdown.
 */
export function startCustomerManifestWorker(
  context: IWorkContext,
  input: IManifestWorkerArgs,
): IBackgroundWorker {
  const running = new Set<Promise<void>>();
  return startPollingWorker({
    runRound: async (trace) => {
      const room = CONCURRENT_READINGS - running.size;
      if (room <= 0) return "idle";
      const claimed = await claimDueManifests({ limit: room });
      for (const service of claimed) {
        const reading = read(tracedContextOf(context, trace), { ...input, claimed: service });
        running.add(reading);
        void reading.finally(() => running.delete(reading));
      }
      return claimed.length === room ? "more" : "idle";
    },
    intervalMs: Math.min(MAX_POLL_MS, usePlatformConfig().durations.manifestRefresh),
    logger: context.logger,
    name: "customerManifest",
    telemetry: useTelemetry(),
  });
}

/**
 * Reads and records the manifest of one claimed service; a failure is
 * logged, and the service is read again once its claim runs out.
 */
async function read(
  context: IWorkContext,
  input: IManifestWorkerArgs & { readonly claimed: IClaimedManifest },
): Promise<void> {
  const done = await attempt(async () => {
    const reading = await readCustomerManifest(input.claimed);
    await recordManifestReading(context, { ...input, reading });
  });
  if (!done.isOk) {
    context.logger.warn("reading a customer service manifest failed", {
      tenantId: input.claimed.tenantId,
      slug: input.claimed.slug,
      error: done.error,
    });
  }
}
