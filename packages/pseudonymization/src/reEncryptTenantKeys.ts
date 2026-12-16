import { reEncryptSecret } from "@fundusstack/secrets";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { SqlPseudonymKeysInput } from "./interfaces/SqlPseudonymKeysInput.ts";
import type { TenantWorkInput } from "./interfaces/TenantWorkInput.ts";
import { tableNamesOf } from "./tableNamesOf.ts";
import { tenantKeyAssociatedData } from "./tenantKeyAssociatedData.ts";

/** `SqlPseudonymKeys.reEncryptKeys`: moves the stored keys of a tenant to its active data key. */
export async function reEncryptTenantKeys(
  store: SqlPseudonymKeysInput,
  input: TenantWorkInput,
): Promise<number> {
  const { sql, tenantId } = input;
  await checkTenantTransaction(sql, tenantId);
  const { tenantKey } = tableNamesOf(store.tables);
  const rows = await sql.query(
    `select version, ciphertext from ${tenantKey} where tenant_id = $1 order by version for update`,
    [tenantId],
  );
  const keyRing = await store.dataKeys.keyRingOf(tenantId);
  let changed = 0;
  for (const row of rows) {
    const version = Number(row["version"]);
    const ciphertext = String(row["ciphertext"]);
    const associatedData = tenantKeyAssociatedData(tenantId, version);
    const renewed = reEncryptSecret({ keyRing, ciphertext, associatedData });
    if (renewed === ciphertext) continue;
    await sql.query(`update ${tenantKey} set ciphertext = $3 where tenant_id = $1 and version = $2`, [
      tenantId,
      version,
      renewed,
    ]);
    changed += 1;
  }
  return changed;
}
