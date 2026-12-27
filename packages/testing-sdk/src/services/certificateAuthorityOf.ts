import { createCertificateAuthority, type ICertificateAuthority } from "@fundusstack/server-sdk/mtls";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";

/** How long the authority of an organisation is valid: ten years. */
const VALID_FOR_MS = 315_360_000_000;

/**
 * The certificate authority of an organisation, created at its first use and
 * then the same until `reset`, as the authority of a tenant stays the same.
 *
 * @param state - The fake platform's state.
 * @param tenantId - The organisation.
 * @returns Its authority with the private key.
 */
export function certificateAuthorityOf(
  state: Pick<IFakePlatformState, "certificateAuthorities">,
  tenantId: string,
): Promise<ICertificateAuthority> {
  const known = state.certificateAuthorities.get(tenantId);
  if (known !== undefined) return known;
  const created = createCertificateAuthority({
    commonName: `Fundus tenant ${tenantId}`,
    validForMs: VALID_FOR_MS,
  });
  state.certificateAuthorities.set(tenantId, created);
  return created;
}
