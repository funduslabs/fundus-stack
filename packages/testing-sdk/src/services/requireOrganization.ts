import { ok } from "node:assert/strict";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";

/**
 * The tenant id of a named organisation; fails when no organisation has that name.
 *
 * @param world - The scenario's world, which holds the organisations by name.
 * @param name - The organisation's name as the feature file writes it.
 * @returns The ID of the organisation's tenant.
 */
export function requireOrganization(world: IFakePlatformWorld, name: string): string {
  const organization = world.organizations.get(name);
  ok(organization, `No organization is called ${name}.`);
  return organization.tenantId;
}
