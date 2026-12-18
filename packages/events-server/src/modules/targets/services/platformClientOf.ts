import { err } from "@fundusstack/core";
import { createPlatformClient, type PlatformClient } from "@fundusstack/platform-sdk";
import type { PlatformTargetInput } from "../interfaces/PlatformTargetInput.ts";

/**
 * A platform client with the product credential of one tenant. Every
 * credential is checked to belong to that tenant before it is used, also
 * one from a custom `credentials`, so a message never acts in another
 * tenant. With `traceparent` every request sends it.
 */
export function platformClientOf(
  input: PlatformTargetInput,
  tenantId: string,
  traceparent?: string,
): PlatformClient {
  const transport = input.credentials.forTenant(tenantId);
  return createPlatformClient({
    platformUrl: input.platformUrl,
    transport: {
      ...(transport.renew === undefined ? {} : { renew: (rejected) => transport.renew?.(rejected) }),
      credential: async () => {
        const credential = await transport.credential();
        if (!credential.isOk || credential.value.tenantId === tenantId) return credential;
        return err({
          code: "forbidden",
          detail: `The credential belongs to tenant ${credential.value.tenantId}, the message to ${tenantId}.`,
          status: 403,
          errors: [],
        });
      },
    },
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
    ...(traceparent === undefined ? {} : { traceparent: () => traceparent }),
  });
}
