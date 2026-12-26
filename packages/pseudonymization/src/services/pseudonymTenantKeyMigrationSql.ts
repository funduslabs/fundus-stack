import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IPseudonymMigration } from "../interfaces/IPseudonymMigration.ts";
import { checkName } from "./checkName.ts";
import { tableNamesOf } from "./tableNamesOf.ts";
import { tenantIsolationSql } from "./tenantIsolationSql.ts";

/**
 * The SQL that creates `<prefix>_tenant_key`, the encrypted tenant keys of
 * `createSqlPseudonymKeys`, for a custom migration of the product database:
 * one row per tenant and key version, with forced row-level security on
 * `app.tenant_id`.
 *
 * @param input - The schema, table prefix and application role of the tenant key table.
 * @returns The migration SQL, or `invalid_config` for a bad name.
 */
export function pseudonymTenantKeyMigrationSql(
  input: IPseudonymMigration,
): IResult<string, IError<"invalid_config">> {
  const checked = tableNamesOf(input);
  if (!checked.isOk) return checked;
  const role = checkName("applicationRole", input.applicationRole);
  if (!role.isOk) return role;
  const names = checked.value;
  const roleName = `"${input.applicationRole}"`;
  return ok(`create table ${names.tenantKey} (
  tenant_id text not null,
  version integer not null check (version > 0),
  ciphertext text not null,
  created_at timestamptz not null default now(),
  primary key (tenant_id, version)
);
${tenantIsolationSql(names.tenantKey)}
grant usage on schema "${input.schema}" to ${roleName};
grant select, insert, update, delete on ${names.tenantKey} to ${roleName};
`);
}
