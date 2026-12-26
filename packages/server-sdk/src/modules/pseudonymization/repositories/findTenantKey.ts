import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { decryptSecret } from "../../secrets/services/decryptSecret.ts";
import type { IPseudonymKey } from "../interfaces/IPseudonymKey.ts";
import type { IPseudonymKeyStore } from "../interfaces/IPseudonymKeyStore.ts";
import { namesOf } from "../services/namesOf.ts";
import { tenantKeyAssociatedData } from "../services/tenantKeyAssociatedData.ts";

/**
 * The decrypted bytes of a stored tenant key, `undefined` when the version is not stored.
 *
 * @param store - The table location and the data keys that decrypt the stored key.
 * @param input - The tenant transaction, the tenant and the key version to read.
 * @returns The key bytes, `undefined` for a version that is not stored, or the error of the decryption.
 */
export async function findTenantKey(
  store: IPseudonymKeyStore,
  input: IPseudonymKey,
): Promise<IResult<Uint8Array | undefined, IError>> {
  const { sql, tenantId, version } = input;
  const [row] = await sql.query(
    `select ciphertext from ${namesOf(store.tables).tenantKey} where tenant_id = $1 and version = $2`,
    [tenantId, version],
  );
  if (row === undefined) return ok(undefined);
  const keyRing = await store.dataKeys.keyRingOf(tenantId);
  if (!keyRing.isOk) return keyRing;
  const plaintext = decryptSecret({
    keyRing: keyRing.value,
    ciphertext: String(row["ciphertext"]),
    associatedData: tenantKeyAssociatedData(tenantId, version),
  });
  return plaintext.isOk ? ok(new Uint8Array(Buffer.from(plaintext.value, "base64"))) : plaintext;
}
