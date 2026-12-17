import { FundusError } from "@fundusstack/core";
import {
  createCertificateAuthority,
  readPrivateKey,
  revealPrivateKey,
  type ICertificateAuthority,
} from "@fundusstack/mtls";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { findTenantAuthority } from "../repositories/findTenantAuthority.ts";
import { insertTenantAuthority } from "../repositories/insertTenantAuthority.ts";
import { tenantAuthorityBindingOf } from "./tenantAuthorityBindingOf.ts";

/** How long the authority of a tenant is valid: it outlives every certificate it signs. */
const AUTHORITY_VALID_FOR_MS = 20 * 365 * 86_400_000;

/**
 * The certificate authority of a tenant, created at the first use (or when
 * the tenant is set up) and the same from then on: an ECDSA P-256 key,
 * stored encrypted with the data key of the tenant, and a self-signed
 * certificate. Replicas that create it at the same time agree on the one
 * stored first.
 */
export async function ensureTenantAuthority(
  context: ApplicationContext,
  tenantId: string,
): Promise<ICertificateAuthority> {
  const keyRing = await context.dataKeys.keyRingOf(tenantId);
  const associatedData = tenantAuthorityBindingOf(tenantId);
  const stored = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const existing = await findTenantAuthority(transaction);
      if (existing !== undefined) return existing;
      const created = await createCertificateAuthority({
        commonName: `Fundus tenant ${tenantId}`,
        validForMs: AUTHORITY_VALID_FOR_MS,
      });
      const pem = revealPrivateKey(created.privateKey);
      if (!pem.isOk) throw new FundusError("internal", pem.error.detail);
      const privateKey = encryptSecret({ keyRing, plaintext: pem.value, associatedData });
      await insertTenantAuthority(transaction, { tenantId, certificate: created.certificate, privateKey });
      return (
        (await findTenantAuthority(transaction)) ?? { tenantId, certificate: created.certificate, privateKey }
      );
    },
  });
  const key = readPrivateKey(decryptSecret({ keyRing, ciphertext: stored.privateKey, associatedData }));
  if (!key.isOk) throw new FundusError("internal", "The stored authority of the tenant cannot be read.");
  return { certificate: stored.certificate, privateKey: key.value };
}
