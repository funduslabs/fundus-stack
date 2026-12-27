import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { setTimeout as sleep } from "node:timers/promises";
import { createTestClient } from "../createTestClient.ts";
import { sendScenarioRequest } from "../http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/** How long the manifest worker may take to read a manifest. */
const TIMEOUT_MS = 20_000;

/**
 * Waits until the platform's reading of a customer service's manifest gave
 * `state`: reads the service once a second, from an address of its own so
 * the polls do not use up the principal's rate limit, and as long as a
 * `429` tells it to.
 *
 * @param world - The scenario.
 * @param input - Who reads which service of which tenant, and the state to wait for.
 */
export async function awaitManifestState(
  world: PlatformWorld,
  input: {
    readonly principal: string;
    readonly tenant: string;
    readonly customerServiceId: string;
    readonly state: string;
  },
): Promise<void> {
  const { clientAddress } = createTestClient();
  let last = "no answer";
  await waitUntil(
    async () => {
      const { response } = await sendScenarioRequest(world, {
        method: "GET",
        path: `/api/platform/v1/organization/customer-services/${input.customerServiceId}`,
        tenant: input.tenant,
        principal: input.principal,
        clientAddress,
      });
      if (response.status === 429) {
        await sleep(Number(response.headers["retry-after"] ?? "1") * 1000);
        return undefined;
      }
      const attributes = (response.json as { data?: { attributes?: Record<string, unknown> } } | undefined)
        ?.data?.attributes;
      last = `${response.status} ${String(attributes?.["manifestState"])} ${String(attributes?.["manifestReason"])}`;
      return attributes?.["manifestState"] === input.state ? true : undefined;
    },
    { timeoutMs: TIMEOUT_MS, intervalMs: 1000, description: `manifest state ${input.state} (last: ${last})` },
  ).catch((error: unknown) => {
    throw new Error(`${error instanceof Error ? error.message : String(error)} Last answer: ${last}`, {
      cause: error,
    });
  });
}
