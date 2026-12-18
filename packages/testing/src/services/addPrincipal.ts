import type { FakePlatformWorld } from "../interfaces/FakePlatformWorld.ts";
import type { PrincipalStepInput } from "../interfaces/PrincipalStepInput.ts";
import { requireOrganization } from "./requireOrganization.ts";

/** Creates a named user or service account of a named organisation. */
export async function addPrincipal(world: FakePlatformWorld, input: PrincipalStepInput): Promise<void> {
  const principal = await world.fakePlatform.addPrincipal({
    tenantId: requireOrganization(world, input.organization),
    type: input.type,
  });
  world.principals.set(input.name, principal);
  world.values.set(input.name, principal.id);
}
