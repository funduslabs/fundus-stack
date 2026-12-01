import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import type { Principal } from "./interfaces/Principal.ts";

/**
 * The scenario's principal with that alias; fails when no `Given` step created it.
 */
export function requirePrincipal(world: PlatformWorld, alias: string): Principal {
  const principal = world.principals.get(alias);
  if (principal === undefined) throw new Error(`The scenario has no principal "${alias}".`);
  return principal;
}
