import { ok } from "node:assert/strict";
import type { IFakePrincipal } from "../interfaces/IFakePrincipal.ts";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";

/**
 * A named principal; fails when no user or service account has that name.
 *
 * @param world - The scenario's world, which holds the principals by name.
 * @param name - The user's or service account's name as the feature file writes it.
 * @returns The principal the scenario created under that name.
 */
export function requirePrincipal(world: IFakePlatformWorld, name: string): IFakePrincipal {
  const principal = world.principals.get(name);
  ok(principal, `No user or service account is called ${name}.`);
  return principal;
}
