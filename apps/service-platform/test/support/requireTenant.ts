import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import type { TenantFixture } from "./interfaces/TenantFixture.ts";

/**
 * The scenario's tenant with that alias; fails when no `Given` step created it.
 */
export function requireTenant(world: PlatformWorld, alias: string): TenantFixture {
  const tenant = world.tenants.get(alias);
  if (tenant === undefined)
    throw new Error(`The scenario has no tenant "${alias}"; add Given a tenant "${alias}".`);
  return tenant;
}
