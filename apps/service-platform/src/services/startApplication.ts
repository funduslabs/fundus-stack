import { setTimeout as sleep } from "node:timers/promises";
import { attempt, ok } from "@fundusstack/core";
import { assertApplicationRole } from "../repositories/assertApplicationRole.ts";
import { migrateDatabase } from "../repositories/migrateDatabase.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { PollingWorker } from "@fundusstack/events-server";
import { startOutboxDispatcher } from "./startOutboxDispatcher.ts";
import type { BackgroundWorker } from "../interfaces/BackgroundWorker.ts";
import type { RunningApplication } from "../interfaces/RunningApplication.ts";
import type { StartInput } from "../interfaces/StartInput.ts";
import { retryStartStep } from "./retryStartStep.ts";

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
 * `/health/ready` fails until both steps are done.
 */
export function startApplication(context: ApplicationContext, input: StartInput): RunningApplication {
  const controller = new AbortController();
  const { signal } = controller;
  let dispatcher: PollingWorker | undefined;
  let workers: BackgroundWorker[] = [];
  const database = retryStartStep(context, {
    name: "database migrations",
    step: context.start.database,
    signal,
    run: async () => {
      await migrateDatabase(context.config);
      return assertApplicationRole(context);
    },
  }).then(() => {
    if (signal.aborted) return;
    const started = startOutboxDispatcher(context);
    if (started.isOk) dispatcher = started.value;
    else context.logger.error("outbox dispatcher not started", { error: started.error });
    workers = input.workers.map((start) => start(context));
  });
  const rewrap = database.then(() =>
    retryStartStep(context, {
      name: "data key rewrap",
      step: { done: false },
      signal,
      run: async () => {
        await input.rewrapDataKeys(context);
        return ok(undefined);
      },
    }),
  );
  const products = database
    .then(() =>
      retryStartStep(context, {
        name: "SpiceDB schema and products",
        step: context.start.spiceDbSchema,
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
      await context.realtime.close();
      context.valkey.disconnect();
      await context.database.$client.end({ timeout: 5 });
    },
  };
}

/** Reads the manifests again every `durations.manifestRefresh` until the service stops. */
async function refreshPeriodically(
  context: ApplicationContext,
  options: { readonly input: StartInput; readonly signal: AbortSignal },
): Promise<void> {
  while (!options.signal.aborted) {
    // Shutdown aborts the wait; the loop then ends.
    await attempt(() =>
      sleep(context.config.durations.manifestRefresh, undefined, { signal: options.signal }),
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
