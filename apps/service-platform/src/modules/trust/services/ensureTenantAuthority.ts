import { err, type IResult, ok } from "@fundusstack/core";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import {
  createCertificateAuthority,
  readPrivateKey,
  revealPrivateKey,
  type ICertificateAuthority,
} from "@fundusstack/mtls";
import type { RequestError } from "@fundusstack/server";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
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
 * stored first. `500` `internal` for a key that cannot be stored or read.
 */
export async function ensureTenantAuthority(
  context: ApplicationContext,
  tenantId: string,
): Promise<IResult<ICertificateAuthority, RequestError>> {
  const ring = await keyRingOf(context, tenantId);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  const associatedData = tenantAuthorityBindingOf(tenantId);
  const stored = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const existing = await findTenantAuthority(transaction);
      if (existing !== undefined) return ok(existing);
      const created = await createCertificateAuthority({
        commonName: `Fundus tenant ${tenantId}`,
        validForMs: AUTHORITY_VALID_FOR_MS,
      });
      const pem = revealPrivateKey(created.privateKey);
      if (!pem.isOk) return err({ code: "internal", detail: pem.error.detail, cause: pem.error });
      const encrypted = encryptSecret({ keyRing, plaintext: pem.value, associatedData });
      if (!encrypted.isOk) return encrypted;
      const privateKey = encrypted.value;
      await insertTenantAuthority(transaction, { tenantId, certificate: created.certificate, privateKey });
      return ok(
        (await findTenantAuthority(transaction)) ?? {
          tenantId,
          certificate: created.certificate,
          privateKey,
        },
      );
    },
  });
  if (!stored.isOk) return stored;
  const pem = decryptSecret({ keyRing, ciphertext: stored.value.privateKey, associatedData });
  if (!pem.isOk) return pem;
  const key = readPrivateKey(pem.value);
  if (!key.isOk) {
    return err({
      code: "internal",
      detail: "The stored authority of the tenant cannot be read.",
      cause: key.error,
    });
  }
  return ok({ certificate: stored.value.certificate, privateKey: key.value });
}
