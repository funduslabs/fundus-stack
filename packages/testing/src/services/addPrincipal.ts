import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";
import type { IPrincipalStep } from "../interfaces/IPrincipalStep.ts";
import { requireOrganization } from "./requireOrganization.ts";

/** Creates a named user or service account of a named organisation. */
export async function addPrincipal(world: IFakePlatformWorld, input: IPrincipalStep): Promise<void> {
  const principal = await world.fakePlatform.addPrincipal({
    tenantId: requireOrganization(world, input.organization),
    type: input.type,
  });
  world.principals.set(input.name, principal);
  world.values.set(input.name, principal.id);
}
