import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import { sql } from "drizzle-orm";
import { ok } from "@fundusstack/platform-sdk/core";
import { stepDoneOf } from "./stepDoneOf.ts";
import { withTimeout } from "./withTimeout.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useStartState } from "../clients/useStartState.ts";

/**
 * Readiness of PostgreSQL: migrations applied and the application role
 * answers a query within the readiness timeout.
 *
 * @returns The readiness check `postgres:connection`.
 */
export function createDatabaseReadinessCheck(): IReadinessCheck {
  return {
    name: "postgres:connection",
    check: async () => {
      const done = stepDoneOf(useStartState().database, "migrations");
      if (!done.isOk) return done;
      await withTimeout(useDatabase().execute(sql`select 1`), usePlatformConfig().durations.readinessTimeout);
      return ok(undefined);
    },
  };
}
