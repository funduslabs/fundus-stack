import { type IMemoized, memoize } from "@fundusstack/core";
import type { ReadinessCheck } from "@fundusstack/server";
import { createDatabaseReadinessCheck } from "../services/createDatabaseReadinessCheck.ts";
import { createSpiceDbReadinessCheck } from "../services/createSpiceDbReadinessCheck.ts";
import { createValkeyReadinessCheck } from "../services/createValkeyReadinessCheck.ts";
import { spiceDbConnectionOf } from "../services/spiceDbConnectionOf.ts";
import { useDatabase } from "./useDatabase.ts";
import { usePlatformOutbox } from "./usePlatformOutbox.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";
import { useRealtimeHub } from "./useRealtimeHub.ts";
import { useStartState } from "./useStartState.ts";

/** The readiness checks of PostgreSQL, SpiceDB and Valkey that `/health/ready` runs. */
export const useReadinessChecks: IMemoized<readonly ReadinessCheck[]> = memoize(() => {
  const config = usePlatformConfig();
  const context = {
    config,
    database: useDatabase(),
    outbox: usePlatformOutbox(),
    spiceDb: spiceDbConnectionOf(config),
    start: useStartState(),
  };
  return [
    createDatabaseReadinessCheck(context),
    createSpiceDbReadinessCheck(context),
    createValkeyReadinessCheck({ realtime: useRealtimeHub(), timeoutMs: config.durations.readinessTimeout }),
  ];
});
