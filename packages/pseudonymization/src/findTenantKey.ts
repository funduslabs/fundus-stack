import { decryptSecret } from "@fundusstack/secrets";
import type { PseudonymKeyInput } from "./interfaces/PseudonymKeyInput.ts";
import type { SqlPseudonymKeysInput } from "./interfaces/SqlPseudonymKeysInput.ts";
import { tableNamesOf } from "./tableNamesOf.ts";
import { tenantKeyAssociatedData } from "./tenantKeyAssociatedData.ts";

/** The decrypted bytes of a stored tenant key, `undefined` when the version is not stored. */
export async function findTenantKey(
  store: SqlPseudonymKeysInput,
  input: PseudonymKeyInput,
): Promise<Uint8Array | undefined> {
  const { sql, tenantId, version } = input;
  const [row] = await sql.query(
    `select ciphertext from ${tableNamesOf(store.tables).tenantKey} where tenant_id = $1 and version = $2`,
    [tenantId, version],
  );
  if (row === undefined) return undefined;
  const plaintext = decryptSecret({
    keyRing: await store.dataKeys.keyRingOf(tenantId),
    ciphertext: String(row["ciphertext"]),
    associatedData: tenantKeyAssociatedData(tenantId, version),
  });
  return new Uint8Array(Buffer.from(plaintext, "base64"));
}
