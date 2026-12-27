import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { encryptSecret } from "../../secrets/services/encryptSecret.ts";
import type { IPseudonymKey } from "../interfaces/IPseudonymKey.ts";
import type { IPseudonymKeyStore } from "../interfaces/IPseudonymKeyStore.ts";
import { namesOf } from "../services/namesOf.ts";
import { tenantKeyAssociatedData } from "../services/tenantKeyAssociatedData.ts";

/**
 * Encrypts a key (base64) with the tenant's data key and stores it, unless
 * the version is stored already: of concurrent writers the first wins.
 *
 * @param store - The table location and the data keys that encrypt the key.
 * @param input - The tenant transaction, the tenant and the key version to store.
 * @param key - The key bytes, base64 encoded.
 * @returns Nothing on success, or the error of the encryption or the insert.
 */
export async function insertTenantKey(
  store: IPseudonymKeyStore,
  input: IPseudonymKey,
  key: string,
): Promise<IResult<void, IError>> {
  const { sql, tenantId, version } = input;
  const keyRing = await store.dataKeys.keyRingOf(tenantId);
  if (!keyRing.isOk) return keyRing;
  const ciphertext = encryptSecret({
    keyRing: keyRing.value,
    plaintext: key,
    associatedData: tenantKeyAssociatedData(tenantId, version),
  });
  if (!ciphertext.isOk) return ciphertext;
  await sql.query(
    `insert into ${namesOf(store.tables).tenantKey} (tenant_id, version, ciphertext) values ($1, $2, $3)
     on conflict do nothing`,
    [tenantId, version, ciphertext.value],
  );
  return ok(undefined);
}
