import { type IError, type IResult, ok } from "@fundusstack/core";
import { encryptSecret } from "@fundusstack/secrets";
import type { PseudonymKeyInput } from "../interfaces/PseudonymKeyInput.ts";
import type { SqlPseudonymKeysInput } from "../interfaces/SqlPseudonymKeysInput.ts";
import { namesOf } from "../services/namesOf.ts";
import { tenantKeyAssociatedData } from "../services/tenantKeyAssociatedData.ts";

/**
 * Encrypts a key (base64) with the tenant's data key and stores it, unless
 * the version is stored already: of concurrent writers the first wins.
 */
export async function insertTenantKey(
  store: SqlPseudonymKeysInput,
  input: PseudonymKeyInput,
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
