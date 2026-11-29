import { sql } from "drizzle-orm";
import type { ReadinessCheck } from "../interfaces/ReadinessCheck.ts";
import { assertStepDone } from "./assertStepDone.ts";
import type { ReadinessCheckContext } from "./interfaces/ReadinessCheckContext.ts";
import { withTimeout } from "./withTimeout.ts";

/**
 * Readiness of PostgreSQL: migrations applied and the application role
 * answers a query within the readiness timeout.
 */
export function createDatabaseReadinessCheck(context: ReadinessCheckContext): ReadinessCheck {
  return {
    name: "postgres:connection",
    check: async () => {
      assertStepDone(context.start.database, "migrations");
      await withTimeout(context.database.execute(sql`select 1`), context.config.durations.readinessTimeout);
    },
  };
}
