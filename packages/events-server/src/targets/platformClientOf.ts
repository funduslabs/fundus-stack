import { createPlatformClient, type PlatformClient } from "@funduslabs/platform-sdk";
import type { PlatformTargetInput } from "./interfaces/PlatformTargetInput.ts";

/**
 * A platform client with the product credential of one tenant.
 */
export function platformClientOf(input: PlatformTargetInput, tenantId: string): PlatformClient {
  return createPlatformClient({
    platformUrl: input.platformUrl,
    transport: input.credentials.forTenant(tenantId),
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
  });
}
