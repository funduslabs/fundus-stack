import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/core";
import { assertApplicationRole } from "../repositories/assertApplicationRole.ts";
import { migrateDatabase } from "../repositories/migrateDatabase.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import type { IPollingWorker } from "@fundusstack/events-server";
import { startOutboxDispatcher } from "./startOutboxDispatcher.ts";
import type { IBackgroundWorker } from "../interfaces/IBackgroundWorker.ts";
import type { IRunningApplication } from "../interfaces/IRunningApplication.ts";
import type { IStartApplicationArgs } from "../interfaces/IStartApplicationArgs.ts";
import { retryStartStep } from "./retryStartStep.ts";
import { createStartStep } from "./createStartStep.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useStartState } from "../clients/useStartState.ts";

/**
 * Starts what runs beside the HTTP server: migrates the database and checks
 * the application role, then starts the outbox dispatcher and the modules'
 * workers (webhook deliveries) and reads the
 * products' manifests, writes the composed SpiceDB schema, creates the
 * tenant of `platform.setup` (or applies its address), brings the
 * tenants' enabled products and SpiceDB together and the configured
 * operators and SpiceDB (all start
 * steps retried until they succeed), wraps the data keys again after a master
 * key rotation, then reads the manifests again every
 * `durations.manifestRefresh`. The server answers meanwhile;
 * `GET /api/platform/v1/health/ready` fails until both steps are done.
 */
export function startApplication(context: IWorkContext, input: IStartApplicationArgs): IRunningApplication {
  const controller = new AbortController();
  const { signal } = controller;
  let dispatcher: IPollingWorker | undefined;
  let workers: IBackgroundWorker[] = [];
  const database = retryStartStep(context, {
    name: "database migrations",
    step: useStartState().database,
    signal,
    run: async () => {
      await migrateDatabase(usePlatformConfig());
      return assertApplicationRole();
    },
  }).then(() => {
    if (signal.aborted) return;
    const started = startOutboxDispatcher(context, input.outboxConsumers);
    if (started.isOk) dispatcher = started.value;
    else context.logger.error("outbox dispatcher not started", { error: started.error });
    workers = input.workers.map((start) => start(context));
  });
  const rewrap = database.then(() =>
    retryStartStep(context, {
      name: "data key rewrap",
      step: createStartStep(),
      signal,
      run: () => input.rewrapDataKeys(context),
    }),
  );
  const products = database
    .then(() =>
      retryStartStep(context, {
        name: "SpiceDB schema and products",
        step: useStartState().spiceDbSchema,
        signal,
        run: async () => {
          const refreshed = await input.refreshProducts(context);
          if (!refreshed.isOk) return refreshed;
          const setup = await input.applySetup(context);
          if (!setup.isOk) return setup;
          const synced = await input.syncEnabledProducts(context);
          if (!synced.isOk) return synced;
          return input.syncOperators(context);
        },
      }),
    )
    .then(() => refreshPeriodically(context, { input, signal }));
  return {
    stop: async () => {
      controller.abort();
      await Promise.all([database, rewrap, products]);
      await Promise.all([dispatcher?.stop(), ...workers.map((worker) => worker.stop())]);
    },
  };
}

/** Reads the manifests again every `durations.manifestRefresh` until the service stops. */
async function refreshPeriodically(
  context: IWorkContext,
  options: { readonly input: IStartApplicationArgs; readonly signal: AbortSignal },
): Promise<void> {
  while (!options.signal.aborted) {
    // Shutdown aborts the wait; the loop then ends.
    await attempt(() =>
      sleep(usePlatformConfig().durations.manifestRefresh, undefined, { signal: options.signal }),
    );
    if (options.signal.aborted) return;
    const refreshed = await attempt(() => options.input.refreshProducts(context));
    const error = refreshed.isOk
      ? refreshed.value.isOk
        ? undefined
        : refreshed.value.error
      : refreshed.error;
    if (error !== undefined) context.logger.warn("refreshing the products failed", { error });
  }
}
