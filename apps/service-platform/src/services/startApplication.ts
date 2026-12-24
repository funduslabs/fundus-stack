import { setTimeout as sleep } from "node:timers/promises";
import { attempt, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { assertApplicationRole } from "../repositories/assertApplicationRole.ts";
import { migrateDatabase } from "../repositories/migrateDatabase.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { startOutboxDispatcher } from "./startOutboxDispatcher.ts";
import type { IBackgroundWorker } from "../interfaces/IBackgroundWorker.ts";
import type { IRunningApplication } from "../interfaces/IRunningApplication.ts";
import type { IStartApplicationArgs } from "../interfaces/IStartApplicationArgs.ts";
import { warnOfLongRequests } from "./warnOfLongRequests.ts";
import { observeConnectionWaits } from "./observeConnectionWaits.ts";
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
 *
 * @param context - The work context with the database, SpiceDB and the logger.
 * @param input - What the start needs beside the context, such as the modules' consumers and workers.
 * @returns The running application, to stop on shutdown.
 */
export function startApplication(context: IWorkContext, input: IStartApplicationArgs): IRunningApplication {
  observeConnectionWaits();
  warnOfLongRequests(context);
  const controller = new AbortController();
  const { signal } = controller;
  const database = retryStartStep(context, {
    name: "database migrations",
    step: useStartState().database,
    signal,
    run: async () => {
      await migrateDatabase(usePlatformConfig());
      return assertApplicationRole();
    },
  }).then(() => startWorkers(context, { input, signal }));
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
        run: () => applyProducts(context, input),
      }),
    )
    .then(() => refreshPeriodically(context, { input, signal }));
  return {
    stop: async () => {
      controller.abort();
      const [workers] = await Promise.all([database, rewrap, products]);
      await Promise.all(workers.map((worker) => worker.stop()));
    },
  };
}

/**
 * Starts the outbox dispatcher and the modules' workers once the database
 * is ready, unless the service is stopping; returns what was started.
 */
function startWorkers(
  context: IWorkContext,
  options: { readonly input: IStartApplicationArgs; readonly signal: AbortSignal },
): readonly IBackgroundWorker[] {
  if (options.signal.aborted) return [];
  const started = startOutboxDispatcher(context, options.input.outboxConsumers);
  if (!started.isOk) context.logger.error("outbox dispatcher not started", { error: started.error });
  const workers = options.input.workers.map((start) => start(context));
  return started.isOk ? [started.value, ...workers] : workers;
}

/** Reads the products' manifests, applies `platform.setup` and brings the enabled products and the operators together with SpiceDB. */
async function applyProducts(
  context: IWorkContext,
  input: IStartApplicationArgs,
): Promise<IResult<void, IRequestError>> {
  const refreshed = await input.refreshProducts(context);
  if (!refreshed.isOk) return refreshed;
  const setup = await input.applySetup(context);
  if (!setup.isOk) return setup;
  const synced = await input.syncEnabledProducts(context);
  if (!synced.isOk) return synced;
  return input.syncOperators(context);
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
