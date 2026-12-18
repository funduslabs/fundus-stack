import type { ReadinessCheck } from "@fundusstack/server";
import { sql } from "drizzle-orm";
import { ok } from "@fundusstack/core";
import { stepDoneOf } from "./stepDoneOf.ts";
import type { ReadinessCheckContext } from "../interfaces/ReadinessCheckContext.ts";
import { withTimeout } from "./withTimeout.ts";

/**
 * Readiness of PostgreSQL: migrations applied and the application role
 * answers a query within the readiness timeout.
 */
export function createDatabaseReadinessCheck(context: ReadinessCheckContext): ReadinessCheck {
  return {
    name: "postgres:connection",
    check: async () => {
      const done = stepDoneOf(context.start.database, "migrations");
      if (!done.isOk) return done;
      await withTimeout(context.database.execute(sql`select 1`), context.config.durations.readinessTimeout);
      return ok(undefined);
    },
  };
}
