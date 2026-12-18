import { type IError, type IResult, ok } from "@fundusstack/core";
import { decryptSecret } from "@fundusstack/secrets";
import type { PseudonymKeyInput } from "../interfaces/PseudonymKeyInput.ts";
import type { SqlPseudonymKeysInput } from "../interfaces/SqlPseudonymKeysInput.ts";
import { namesOf } from "../services/namesOf.ts";
import { tenantKeyAssociatedData } from "../services/tenantKeyAssociatedData.ts";

/** The decrypted bytes of a stored tenant key, `undefined` when the version is not stored. */
export async function findTenantKey(
  store: SqlPseudonymKeysInput,
  input: PseudonymKeyInput,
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
