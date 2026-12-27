import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { ITelemetry } from "@fundusstack/server-sdk/http";
import { useTelemetry } from "./useTelemetry.ts";

/**
 * The counter of the platform's permission checks in SpiceDB
 * (`fundus_authz_checks_total` on the Prometheus endpoint), by `check`
 * (`resource`, `tenant`, `lookup`) and `consistency` (`full`,
 * `at_least_as_fresh`), which shows how often a check still needs full
 * consistency.
 */
export const useAuthzChecks: IMemoized<ReturnType<ITelemetry["meter"]["createCounter"]>> = memoize(() =>
  useTelemetry().meter.createCounter("fundus.authz.checks", {
    description: "Permission checks of the platform in SpiceDB, by check and consistency",
  }),
);
