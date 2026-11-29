import { readSchema } from "../clients/spicedb/readSchema.ts";
import type { ReadinessCheck } from "../interfaces/ReadinessCheck.ts";
import { assertStepDone } from "./assertStepDone.ts";
import type { ReadinessCheckContext } from "./interfaces/ReadinessCheckContext.ts";

/**
 * Readiness of SpiceDB: the base schema was written and SpiceDB serves it
 * within the readiness timeout.
 */
export function createSpiceDbReadinessCheck(context: ReadinessCheckContext): ReadinessCheck {
  return {
    name: "spicedb:connection",
    check: async () => {
      assertStepDone(context.start.spiceDbSchema, "the SpiceDB schema");
      await readSchema(context, AbortSignal.timeout(context.config.durations.readinessTimeout));
    },
  };
}
