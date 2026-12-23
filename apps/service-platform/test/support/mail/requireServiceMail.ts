import { ok } from "node:assert/strict";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/** The id of the mail the scenario read last from its stand-in mail service (`{mailId}`). */
export function requireServiceMail(world: PlatformWorld): string {
  const id = world.values.get("mailId");
  ok(id !== undefined, "The stand-in mail service has received no mail yet.");
  return id;
}
