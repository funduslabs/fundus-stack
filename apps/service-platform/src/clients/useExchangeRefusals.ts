import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createExchangeRefusals } from "../services/createExchangeRefusals.ts";
import { useLogger } from "./useLogger.ts";
import { useValkey } from "./useValkey.ts";

/** Deletes what the gateway cached for revoked sessions and tokens (`createExchangeRefusals`). */
export const useExchangeRefusals: IMemoized<(credentialHashes: readonly string[]) => Promise<void>> = memoize(
  () => createExchangeRefusals({ valkey: useValkey(), logger: useLogger() }),
);
