import { ok } from "node:assert/strict";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";

/** The tenant id of a named organisation. */
export function requireOrganization(world: IFakePlatformWorld, name: string): string {
  const organization = world.organizations.get(name);
  ok(organization, `No organization is called ${name}.`);
  return organization.tenantId;
}
