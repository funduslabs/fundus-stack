import { readSchema } from "@fundusstack/authz";
import type { ReadinessCheck } from "@fundusstack/server";
import { assertStepDone } from "./assertStepDone.ts";
import type { ReadinessCheckContext } from "./interfaces/ReadinessCheckContext.ts";
import { unwrapSpiceDb } from "../authorization/unwrapSpiceDb.ts";

/**
 * Readiness of SpiceDB: the base schema was written and SpiceDB serves it
 * within the readiness timeout.
 */
export function createSpiceDbReadinessCheck(context: ReadinessCheckContext): ReadinessCheck {
  return {
    name: "spicedb:connection",
    check: async () => {
      assertStepDone(context.start.spiceDbSchema, "the SpiceDB schema");
      unwrapSpiceDb(
        await readSchema(context, AbortSignal.timeout(context.config.durations.readinessTimeout)),
      );
    },
  };
}
