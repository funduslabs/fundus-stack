import { err } from "@fundusstack/platform-sdk/core";
import { createPlatformClient, type IPlatformClient } from "@fundusstack/platform-sdk";
import type { IPlatformTarget } from "../interfaces/IPlatformTarget.ts";

/**
 * A platform client with the product credential of one tenant. Every
 * credential is checked to belong to that tenant before it is used, also
 * one from a custom `credentials`, so a message never acts in another
 * tenant. With `traceparent` every request sends it.
 *
 * @param input - The platform URL and the product credentials.
 * @param tenantId - The tenant the client acts in.
 * @param traceparent - The W3C `traceparent` header value to send with every request; none is sent when absent.
 * @returns The platform client of that tenant.
 */
export function platformClientOf(
  input: IPlatformTarget,
  tenantId: string,
  traceparent?: string,
): IPlatformClient {
  const transport = input.credentials.forTenant(tenantId);
  return createPlatformClient({
    platformUrl: input.platformUrl,
    ...(input.demoPlatformUrl === undefined ? {} : { demoPlatformUrl: input.demoPlatformUrl }),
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
