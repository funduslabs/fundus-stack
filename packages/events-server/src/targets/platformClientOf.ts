import { createPlatformClient, type PlatformClient } from "@fundusstack/platform-sdk";
import type { PlatformTargetInput } from "./interfaces/PlatformTargetInput.ts";

/**
 * A platform client with the product credential of one tenant. Every
 * credential is checked to belong to that tenant before it is used, also
 * one from a custom `credentials`, so a message never acts in another
 * tenant.
 */
export function platformClientOf(input: PlatformTargetInput, tenantId: string): PlatformClient {
  const transport = input.credentials.forTenant(tenantId);
  return createPlatformClient({
    platformUrl: input.platformUrl,
    transport: {
      ...(transport.renew === undefined ? {} : { renew: (rejected) => transport.renew?.(rejected) }),
      credential: async () => {
        const credential = await transport.credential();
        if (credential.tenantId !== tenantId)
          throw new Error(
            `The credential belongs to tenant ${credential.tenantId}, the message to ${tenantId}.`,
          );
        return credential;
      },
    },
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
  });
}
