import { baseSchema } from "../clients/spicedb/baseSchema.ts";
import { writeSchema } from "../clients/spicedb/writeSchema.ts";
import { assertApplicationRole } from "../database/assertApplicationRole.ts";
import { migrateDatabase } from "../database/migrateDatabase.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { OutboxDispatcher } from "../outbox/interfaces/OutboxDispatcher.ts";
import { startOutboxDispatcher } from "../outbox/startOutboxDispatcher.ts";
import type { RunningApplication } from "./interfaces/RunningApplication.ts";
import { retryStartStep } from "./retryStartStep.ts";

/**
 * Starts what runs beside the HTTP server: migrates the database and checks
 * the application role, writes the base SpiceDB schema (both retried until
 * they succeed, in parallel), then starts the outbox dispatcher. The server
 * answers meanwhile; `/health/ready` fails until both steps are done.
 */
export function startApplication(context: ApplicationContext): RunningApplication {
  const controller = new AbortController();
  const { signal } = controller;
  let dispatcher: OutboxDispatcher | undefined;
  const database = retryStartStep(context, {
    name: "database migrations",
    step: context.start.database,
    signal,
    run: async () => {
      await migrateDatabase(context.config);
      await assertApplicationRole(context);
    },
  }).then(() => {
    if (!signal.aborted) dispatcher = startOutboxDispatcher(context);
  });
  const spiceDb = retryStartStep(context, {
    name: "SpiceDB schema",
    step: context.start.spiceDbSchema,
    signal,
    run: () => writeSchema(context, baseSchema),
  });
  return {
    stop: async () => {
      controller.abort();
      await Promise.all([database, spiceDb]);
      await dispatcher?.stop();
      await context.database.$client.end({ timeout: 5 });
    },
  };
}
