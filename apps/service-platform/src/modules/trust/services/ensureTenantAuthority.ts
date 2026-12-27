import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import {
  createCertificateAuthority,
  readPrivateKey,
  revealPrivateKey,
  type ICertificateAuthority,
} from "@fundusstack/server-sdk/mtls";
import type { IAssociatedData, IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IStoredTenantAuthority } from "../interfaces/IStoredTenantAuthority.ts";
import { findTenantAuthority } from "../repositories/findTenantAuthority.ts";
import { insertTenantAuthority } from "../repositories/insertTenantAuthority.ts";
import { tenantAuthorityBindingOf } from "./tenantAuthorityBindingOf.ts";

/** How long the authority of a tenant is valid, 20 years: it outlives every certificate it signs. */
const AUTHORITY_VALID_FOR_MS = 630_720_000_000;

/**
 * The certificate authority of a tenant, created at the first use (or when
 * the tenant is set up) and the same from then on: an ECDSA P-256 key,
 * stored encrypted with the data key of the tenant, and a self-signed
 * certificate. Replicas that create it at the same time agree on the one
 * stored first. `500` `internal` for a key that cannot be stored or read.
 *
 * @param context - The logger and span of the work.
 * @param tenantId - The tenant.
 * @returns The certificate and private key of the authority, or why it cannot be had.
 */
export async function ensureTenantAuthority(
  context: IWorkContext,
  tenantId: string,
): Promise<IResult<ICertificateAuthority, IRequestError>> {
  const ring = await keyRingOf(tenantId);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  const associatedData = tenantAuthorityBindingOf(tenantId);
  const stored = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => findOrCreateAuthority(transaction, { tenantId, keyRing, associatedData }),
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

/**
 * The stored authority of the transaction's tenant; a new one, its key
 * encrypted, when there is none. When another replica stored one first, that one.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The tenant, its key ring and the binding of the encrypted key.
 * @returns The authority as stored, or why its key cannot be stored.
 */
async function findOrCreateAuthority(
  transaction: ITenantTransaction,
  input: { readonly tenantId: string; readonly keyRing: IKeyRing; readonly associatedData: IAssociatedData },
): Promise<IResult<IStoredTenantAuthority, IRequestError>> {
  const existing = await findTenantAuthority(transaction);
  if (existing !== undefined) return ok(existing);
  const { tenantId, keyRing, associatedData } = input;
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
    (await findTenantAuthority(transaction)) ?? { tenantId, certificate: created.certificate, privateKey },
  );
}
