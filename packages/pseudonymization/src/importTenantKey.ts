import { timingSafeEqual } from "node:crypto";
import { FundusError } from "@fundusstack/core";
import { checkNotPurged } from "./activeKeyVersions.ts";
import { checkKeyVersion } from "./checkKeyVersion.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { findTenantKey } from "./findTenantKey.ts";
import { insertTenantKey } from "./insertTenantKey.ts";
import type { ImportPseudonymKeyInput } from "./interfaces/ImportPseudonymKeyInput.ts";
import type { SqlPseudonymKeysInput } from "./interfaces/SqlPseudonymKeysInput.ts";
import { tableNamesOf } from "./tableNamesOf.ts";

/** Bytes of a tenant key. */
const KEY_BYTES = 32;

/** `SqlPseudonymKeys.importKey`: stores a key that exists already, never over another one. */
export async function importTenantKey(
  store: SqlPseudonymKeysInput,
  input: ImportPseudonymKeyInput,
): Promise<void> {
  const { sql, tenantId, version, key } = input;
  checkKeyVersion(version);
  if (key.length !== KEY_BYTES) {
    throw new FundusError("bad_request", `A pseudonymization key is ${KEY_BYTES} bytes.`);
  }
  await checkTenantTransaction(sql, tenantId);
  const [versions] = await sql.query(
    `select purged_at from ${tableNamesOf(store.tables).key} where tenant_id = $1 for share`,
    [tenantId],
  );
  checkNotPurged(versions);
  await insertTenantKey(store, input, Buffer.from(key).toString("base64"));
  const stored = await findTenantKey(store, input);
  if (stored === undefined || !timingSafeEqual(stored, key)) {
    throw new FundusError("conflict", `The tenant has another key of version ${version} already.`, {
      status: 409,
      details: { version },
    });
  }
}
