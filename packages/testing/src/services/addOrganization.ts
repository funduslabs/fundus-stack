import type { FakePlatformWorld } from "../interfaces/FakePlatformWorld.ts";
import type { OrganizationStepInput } from "../interfaces/OrganizationStepInput.ts";
import { requireProduct } from "./requireProduct.ts";

/** Creates a named organisation, after checking that the step names the product under test. */
export async function addOrganization(world: FakePlatformWorld, input: OrganizationStepInput): Promise<void> {
  requireProduct(world, input.product);
  const organization = await world.fakePlatform.addOrganization(input.enabled);
  world.organizations.set(input.name, organization);
  world.values.set(input.name, organization.tenantId);
}
