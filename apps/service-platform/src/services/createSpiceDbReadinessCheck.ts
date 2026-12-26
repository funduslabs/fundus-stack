import { readSchema } from "@fundusstack/server-sdk/spicedb";
import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import { err, ok } from "@fundusstack/platform-sdk/core";
import { stepDoneOf } from "./stepDoneOf.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useStartState } from "../clients/useStartState.ts";

/**
 * Readiness of SpiceDB: the base schema was written and SpiceDB serves it
 * within the readiness timeout.
 *
 * @returns The readiness check `spicedb:connection`.
 */
export function createSpiceDbReadinessCheck(): IReadinessCheck {
  return {
    name: "spicedb:connection",
    check: async () => {
      const done = stepDoneOf(useStartState().spiceDbSchema, "the SpiceDB schema");
      if (!done.isOk) return done;
      const schema = await readSchema(
        useSpiceDb(),
        AbortSignal.timeout(usePlatformConfig().durations.readinessTimeout),
      );
      return schema.isOk ? ok(undefined) : err({ detail: schema.error.detail });
    },
  };
}
