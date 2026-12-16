import { FundusError } from "@fundusstack/core";
import { generateDataKey } from "@fundusstack/secrets";
import { checkKeyVersion } from "./checkKeyVersion.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { findTenantKey } from "./findTenantKey.ts";
import { importTenantKey } from "./importTenantKey.ts";
import { insertTenantKey } from "./insertTenantKey.ts";
import type { PseudonymKeyInput } from "./interfaces/PseudonymKeyInput.ts";
import type { SqlPseudonymKeys } from "./interfaces/SqlPseudonymKeys.ts";
import type { SqlPseudonymKeysInput } from "./interfaces/SqlPseudonymKeysInput.ts";
import { reEncryptTenantKeys } from "./reEncryptTenantKeys.ts";
import { tableNamesOf } from "./tableNamesOf.ts";

/**
 * The tenant keys in the table `<prefix>_tenant_key` of the product database
 * (`pseudonymTenantKeyMigrationSql`): each generated on first use and stored
 * encrypted with the data key of the tenant (envelope encryption of
 * `@fundusstack/secrets`), so a new tenant needs no configuration. A bad
 * table name is `invalid_config`.
 */
export function createSqlPseudonymKeys(input: SqlPseudonymKeysInput): SqlPseudonymKeys {
  const { tenantKey } = tableNamesOf(input.tables);
  return {
    keyOf: (key) => findTenantKey(input, key),
    createKey: (key) => createTenantKey(input, key),
    versionsOf: async ({ sql, tenantId }) => {
      const rows = await sql.query(`select version from ${tenantKey} where tenant_id = $1 order by version`, [
        tenantId,
      ]);
      return rows.map((row) => Number(row["version"]));
    },
    destroy: async ({ sql, tenantId }) => {
      // Row-level security would silently delete nothing in a transaction of another tenant.
      await checkTenantTransaction(sql, tenantId);
      await sql.query(`delete from ${tenantKey} where tenant_id = $1`, [tenantId]);
    },
    importKey: (key) => importTenantKey(input, key),
    reEncryptKeys: (work) => reEncryptTenantKeys(input, work),
  };
}

/** The stored key of a version, after storing a new random one when there is none. */
async function createTenantKey(store: SqlPseudonymKeysInput, input: PseudonymKeyInput): Promise<Uint8Array> {
  checkKeyVersion(input.version);
  const existing = await findTenantKey(store, input);
  if (existing !== undefined) return existing;
  await insertTenantKey(store, input, generateDataKey());
  const stored = await findTenantKey(store, input);
  if (stored === undefined) {
    throw new FundusError("internal", "The new pseudonymization key was not stored.");
  }
  return stored;
}
