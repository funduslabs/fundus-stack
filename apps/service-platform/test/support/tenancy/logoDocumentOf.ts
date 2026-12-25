import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requireTenant } from "../requireTenant.ts";

/** The request document that sets the logo of a tenant to a file. */
export function logoDocumentOf(world: PlatformWorld, alias: string, file: Buffer): string {
  const { id } = requireTenant(world, alias);
  return JSON.stringify({ data: { type: "logos", id, attributes: { image: file.toString("base64") } } });
}
