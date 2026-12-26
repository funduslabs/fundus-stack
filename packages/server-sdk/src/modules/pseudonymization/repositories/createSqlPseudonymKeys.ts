import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { generateDataKey } from "../../secrets/services/generateDataKey.ts";
import { checkKeyVersion } from "../services/checkKeyVersion.ts";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import { findTenantKey } from "./findTenantKey.ts";
import { importTenantKey } from "./importTenantKey.ts";
import { insertTenantKey } from "./insertTenantKey.ts";
import type { IPseudonymKey } from "../interfaces/IPseudonymKey.ts";
import type { ISqlPseudonymKeys } from "../interfaces/ISqlPseudonymKeys.ts";
import type { IPseudonymKeyStore } from "../interfaces/IPseudonymKeyStore.ts";
import { reEncryptTenantKeys } from "./reEncryptTenantKeys.ts";
import { tableNamesOf } from "../services/tableNamesOf.ts";

/**
 * The tenant keys in the table `<prefix>_tenant_key` of the product database
 * (`pseudonymTenantKeyMigrationSql`): each generated on first use and stored
 * encrypted with the data key of the tenant (envelope encryption of
 * `@fundusstack/server-sdk/secrets`), so a new tenant needs no configuration. A bad
 * table name is `invalid_config`.
 *
 * @param input - The table location and the data keys that encrypt the tenant keys.
 * @returns The key store, or `invalid_config` for a bad schema or prefix.
 */
export function createSqlPseudonymKeys(
  input: IPseudonymKeyStore,
): IResult<ISqlPseudonymKeys, IError<"invalid_config">> {
  const names = tableNamesOf(input.tables);
  if (!names.isOk) return names;
  const { tenantKey } = names.value;
  return ok({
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
      const checked = await checkTenantTransaction(sql, tenantId);
      if (!checked.isOk) return checked;
      await sql.query(`delete from ${tenantKey} where tenant_id = $1`, [tenantId]);
      return ok(undefined);
    },
    importKey: (key) => importTenantKey(input, key),
    reEncryptKeys: (work) => reEncryptTenantKeys(input, work),
  });
}

/** The stored key of a version, after storing a new random one when there is none. */
async function createTenantKey(
  store: IPseudonymKeyStore,
  input: IPseudonymKey,
): Promise<IResult<Uint8Array, IError>> {
  const version = checkKeyVersion(input.version);
  if (!version.isOk) return version;
  const existing = await findTenantKey(store, input);
  if (!existing.isOk) return existing;
  if (existing.value !== undefined) return ok(existing.value);
  const inserted = await insertTenantKey(store, input, generateDataKey());
  if (!inserted.isOk) return inserted;
  const stored = await findTenantKey(store, input);
  if (!stored.isOk) return stored;
  return stored.value === undefined
    ? err({ code: "internal", detail: "The new pseudonymization key was not stored." })
    : ok(stored.value);
}
