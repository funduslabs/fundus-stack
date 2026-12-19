import { ok } from "node:assert/strict";
import type { IFakePrincipal } from "../interfaces/IFakePrincipal.ts";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";

/** A named principal. */
export function requirePrincipal(world: IFakePlatformWorld, name: string): IFakePrincipal {
  const principal = world.principals.get(name);
  ok(principal, `No user or service account is called ${name}.`);
  return principal;
}
