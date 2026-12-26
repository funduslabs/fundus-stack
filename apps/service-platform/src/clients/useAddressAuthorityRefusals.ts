import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createAddressAuthorityRefusals } from "../services/createAddressAuthorityRefusals.ts";
import { useLogger } from "./useLogger.ts";
import { useValkey } from "./useValkey.ts";

/** Refuses what the gateway cached about the certificate authorities of a tenant's addresses (`createAddressAuthorityRefusals`). */
export const useAddressAuthorityRefusals: IMemoized<(tenantId: string) => Promise<void>> = memoize(() =>
  createAddressAuthorityRefusals({ valkey: useValkey(), logger: useLogger() }),
);
