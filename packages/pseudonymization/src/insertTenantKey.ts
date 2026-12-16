import { encryptSecret } from "@fundusstack/secrets";
import type { PseudonymKeyInput } from "./interfaces/PseudonymKeyInput.ts";
import type { SqlPseudonymKeysInput } from "./interfaces/SqlPseudonymKeysInput.ts";
import { tableNamesOf } from "./tableNamesOf.ts";
import { tenantKeyAssociatedData } from "./tenantKeyAssociatedData.ts";

/**
 * Encrypts a key (base64) with the tenant's data key and stores it, unless
 * the version is stored already: of concurrent writers the first wins.
 */
export async function insertTenantKey(
  store: SqlPseudonymKeysInput,
  input: PseudonymKeyInput,
  key: string,
): Promise<void> {
  const { sql, tenantId, version } = input;
  const ciphertext = encryptSecret({
    keyRing: await store.dataKeys.keyRingOf(tenantId),
    plaintext: key,
    associatedData: tenantKeyAssociatedData(tenantId, version),
  });
  await sql.query(
    `insert into ${tableNamesOf(store.tables).tenantKey} (tenant_id, version, ciphertext) values ($1, $2, $3)
     on conflict do nothing`,
    [tenantId, version, ciphertext],
  );
}
