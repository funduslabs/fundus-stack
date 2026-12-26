import { formatExchange } from "@fundusstack/testing-sdk/steps";
import { sendClientRequest } from "../http/sendClientRequest.ts";
import type { ApplicationStatusInput } from "../interfaces/ApplicationStatusInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Blocks or unblocks a registered application as an admin, through
 * `PATCH /organization/applications/{id}`.
 */
export async function blockApplicationThroughApi(
  world: PlatformWorld,
  input: ApplicationStatusInput,
): Promise<void> {
  const applicationId = world.values.get(`${input.application}.clientId`) ?? "";
  const exchange = await sendClientRequest({
    port: world.environment.service.port,
    client: requirePrincipal(world, input.principal).client,
    request: {
      method: "PATCH",
      host: requireTenant(world, input.tenant).host,
      path: `/api/platform/v1/organization/applications/${applicationId}`,
      headers: { "content-type": "application/vnd.api+json", "if-match": "*" },
      body: JSON.stringify({
        data: { type: "applications", id: applicationId, attributes: { status: input.status } },
      }),
    },
  });
  if (exchange.response.status !== 200) throw new Error(`Expected 200:\n${formatExchange(exchange)}`);
}
