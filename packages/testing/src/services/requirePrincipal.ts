import { ok } from "node:assert/strict";
import type { FakePrincipal } from "../interfaces/FakePrincipal.ts";
import type { FakePlatformWorld } from "../interfaces/FakePlatformWorld.ts";

/** A named principal. */
export function requirePrincipal(world: FakePlatformWorld, name: string): FakePrincipal {
  const principal = world.principals.get(name);
  ok(principal, `No user or service account is called ${name}.`);
  return principal;
}
