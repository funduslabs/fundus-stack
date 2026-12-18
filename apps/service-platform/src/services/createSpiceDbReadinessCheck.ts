import { readSchema } from "@fundusstack/authz";
import type { ReadinessCheck } from "@fundusstack/server";
import { err, ok } from "@fundusstack/core";
import { stepDoneOf } from "./stepDoneOf.ts";
import type { ReadinessCheckContext } from "../interfaces/ReadinessCheckContext.ts";

/**
 * Readiness of SpiceDB: the base schema was written and SpiceDB serves it
 * within the readiness timeout.
 */
export function createSpiceDbReadinessCheck(context: ReadinessCheckContext): ReadinessCheck {
  return {
    name: "spicedb:connection",
    check: async () => {
      const done = stepDoneOf(context.start.spiceDbSchema, "the SpiceDB schema");
      if (!done.isOk) return done;
      const schema = await readSchema(
        context,
        AbortSignal.timeout(context.config.durations.readinessTimeout),
      );
      return schema.isOk ? ok(undefined) : err({ detail: schema.error.detail });
    },
  };
}
