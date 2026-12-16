import { callAsClient } from "../http/callAsClient.ts";
import type { CustomerServiceFixtureInput } from "../interfaces/CustomerServiceFixtureInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";

/**
 * Registers a customer service through `POST /organization/customer-services`
 * with the service account that delivers its events. Remembers
 * `{<slug>.id}`.
 */
export async function registerCustomerServiceThroughApi(
  world: PlatformWorld,
  input: CustomerServiceFixtureInput,
): Promise<void> {
  const serviceAccountId = world.values.get(`${input.serviceAccount}.id`);
  if (serviceAccountId === undefined) {
    throw new Error(`The scenario has no service account "${input.serviceAccount}".`);
  }
  const created = (await callAsClient({
    environment: world.environment,
    client: requirePrincipal(world, input.creator).client,
    method: "POST",
    host: requireTenant(world, input.tenant).host,
    path: "/api/platform/v1/organization/customer-services",
    body: {
      data: {
        type: "customer-services",
        attributes: {
          slug: input.slug,
          url: `https://${input.slug}.example.com`,
          // The remembered value is the PEM as it goes into a JSON string.
          certificateAuthority: JSON.parse(`"${world.values.get("customerAuthority") ?? ""}"`) as string,
        },
        relationships: { serviceAccount: { data: { type: "service-accounts", id: serviceAccountId } } },
      },
    },
    expectedStatus: 201,
  })) as { readonly data: { readonly id: string } };
  world.values.set(`${input.slug}.id`, created.data.id);
}
