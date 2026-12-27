import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";
import type { IAddOrganizationArgs } from "../interfaces/IAddOrganizationArgs.ts";
import { requireProduct } from "./requireProduct.ts";

/**
 * Creates a named organisation, after checking that the step names the product under test.
 *
 * @param world - The scenario's world, which keeps the organisation under its name.
 * @param input - The organisation's name, the product the step names and whether it is enabled.
 */
export async function addOrganization(world: IFakePlatformWorld, input: IAddOrganizationArgs): Promise<void> {
  requireProduct(world, input.product);
  const organization = await world.fakePlatform.addOrganization(input.isEnabled);
  world.organizations.set(input.name, organization);
  world.values.set(input.name, organization.tenantId);
}
