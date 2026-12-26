import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { reEncryptSecret } from "../../secrets/services/reEncryptSecret.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { IPseudonymKeyStore } from "../interfaces/IPseudonymKeyStore.ts";
import type { ITenantWork } from "../interfaces/ITenantWork.ts";
import { namesOf } from "../services/namesOf.ts";
import { tenantKeyAssociatedData } from "../services/tenantKeyAssociatedData.ts";

/**
 * `SqlPseudonymKeys.reEncryptKeys`: moves the stored keys of a tenant to its active data key.
 *
 * @param store - The table location and the data keys of the service.
 * @param input - The tenant transaction and the tenant whose keys are re-encrypted.
 * @returns How many stored keys were changed, or the error of the decryption or the update.
 */
export async function reEncryptTenantKeys(
  store: IPseudonymKeyStore,
  input: ITenantWork,
): Promise<IResult<number, IError>> {
  const { sql, tenantId } = input;
  const checked = await checkTenantTransaction(sql, tenantId);
  if (!checked.isOk) return checked;
  const { tenantKey } = namesOf(store.tables);
  const rows = await sql.query(
    `select version, ciphertext from ${tenantKey} where tenant_id = $1 order by version for update`,
    [tenantId],
  );
  const keyRing = await store.dataKeys.keyRingOf(tenantId);
  if (!keyRing.isOk) return keyRing;
  let changed = 0;
  for (const row of rows) {
    const version = Number(row["version"]);
    const ciphertext = String(row["ciphertext"]);
    const associatedData = tenantKeyAssociatedData(tenantId, version);
    const renewed = reEncryptSecret({ keyRing: keyRing.value, ciphertext, associatedData });
    if (!renewed.isOk) return renewed;
    if (renewed.value === ciphertext) continue;
    await sql.query(`update ${tenantKey} set ciphertext = $3 where tenant_id = $1 and version = $2`, [
      tenantId,
      version,
      renewed.value,
    ]);
    changed += 1;
  }
  return ok(changed);
}
