import { readJsonPointer } from "@funduslabs/testing";
import { callAsClient } from "../http/callAsClient.ts";
import { harnessOperatorClient } from "../identity/harnessOperatorClient.ts";
import type { LicenseGrantInput } from "../interfaces/LicenseGrantInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";
import { testBaseHost } from "../testBaseHost.ts";

/**
 * Gives an organization a license as the harness operator through
 * `POST /tenants/{id}/licenses`, the only way to a license, and remembers
 * its id as `{<product>.license}`.
 */
export async function giveLicenseThroughApi(world: PlatformWorld, input: LicenseGrantInput): Promise<void> {
  const document = await callAsClient({
    environment: world.environment,
    client: await harnessOperatorClient(world.environment),
    method: "POST",
    host: testBaseHost,
    path: `/api/platform/v1/tenants/${requireTenant(world, input.tenant).id}/licenses`,
    body: {
      data: {
        type: "licenses",
        attributes: {
          ...(input.plan === undefined ? {} : { plan: input.plan }),
          ...(input.trialEndsAt === undefined ? {} : { trialEndsAt: input.trialEndsAt }),
        },
        relationships: { product: { data: { type: "products", id: input.product } } },
      },
    },
    expectedStatus: 201,
  });
  world.values.set(`${input.product}.license`, String(readJsonPointer(document, "/data/id")));
}
