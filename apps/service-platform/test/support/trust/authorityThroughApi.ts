import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { readAsOwner } from "../http/readAsOwner.ts";

/**
 * The certificate of a tenant's authority as its owner reads it through
 * `GET /organization/certificate-authority` (`getCertificateAuthority`).
 *
 * @param world - The scenario.
 * @param tenant - The alias of the tenant.
 * @returns The PEM.
 */
export async function authorityThroughApi(world: PlatformWorld, tenant: string): Promise<string> {
  const document = await readAsOwner(world, {
    tenant,
    path: "/api/platform/v1/organization/certificate-authority",
  });
  return String(readJsonPointer(document, "/data/attributes/certificate"));
}
