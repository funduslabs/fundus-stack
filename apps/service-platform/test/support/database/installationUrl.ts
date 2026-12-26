import { postgresUrl } from "@fundusstack/testing-sdk/environment";
import { ok } from "node:assert/strict";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/** The superuser's connection URL to the PostgreSQL of the scenario's fresh installation. */
export function installationUrl(world: PlatformWorld): string {
  const postgres = world.installation?.postgres;
  ok(postgres !== undefined, "The scenario has no installation of its own: add Given a fresh installation.");
  return postgresUrl({ endpoint: postgres, role: postgres.superuser });
}
