import { type IError, type IResult, ok } from "@fundusstack/core";
import { reEncryptSecret } from "@fundusstack/secrets";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { SqlPseudonymKeysInput } from "../interfaces/SqlPseudonymKeysInput.ts";
import type { TenantWorkInput } from "../interfaces/TenantWorkInput.ts";
import { namesOf } from "../services/namesOf.ts";
import { tenantKeyAssociatedData } from "../services/tenantKeyAssociatedData.ts";

/** `SqlPseudonymKeys.reEncryptKeys`: moves the stored keys of a tenant to its active data key. */
export async function reEncryptTenantKeys(
  store: SqlPseudonymKeysInput,
  input: TenantWorkInput,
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
