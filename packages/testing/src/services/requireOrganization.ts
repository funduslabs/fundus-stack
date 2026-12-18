import { ok } from "node:assert/strict";
import type { FakePlatformWorld } from "../interfaces/FakePlatformWorld.ts";

/** The tenant id of a named organisation. */
export function requireOrganization(world: FakePlatformWorld, name: string): string {
  const organization = world.organizations.get(name);
  ok(organization, `No organization is called ${name}.`);
  return organization.tenantId;
}
