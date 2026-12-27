import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { ITelemetry } from "@fundusstack/server-sdk/http";
import { SIGN_IN_LIMITS } from "../constants/SIGN_IN_LIMITS.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * The counter of the sign-ins and codes a limit refused, or withheld without
 * saying so (`installation`), on the Prometheus
 * endpoint as `fundus_platform_sign_in_refusals_total` by `limit`
 * (`SIGN_IN_LIMITS`). Every limit starts at `0`, so `increase()` sees the
 * first refusal of a replica too. No attribute names a tenant or an address
 * (policy § 10.8 (1)).
 */
export const useSignInRefusals: IMemoized<ReturnType<ITelemetry["meter"]["createCounter"]>> = memoize(() => {
  const refusals = useTelemetry().meter.createCounter("fundus.platform.sign_in.refusals", {
    description: "Sign-ins and sign-in codes refused or withheld by a limit, by limit",
  });
  for (const limit of SIGN_IN_LIMITS) refusals.add(0, { limit });
  return refusals;
});
