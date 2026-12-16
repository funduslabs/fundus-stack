import type { PseudonymMigrationInput } from "./interfaces/PseudonymMigrationInput.ts";
import { checkName, tableNamesOf } from "./tableNamesOf.ts";
import { tenantIsolationSql } from "./tenantIsolationSql.ts";

/**
 * The SQL that creates `<prefix>_tenant_key`, the encrypted tenant keys of
 * `createSqlPseudonymKeys`, for a custom migration of the product database:
 * one row per tenant and key version, with forced row-level security on
 * `app.tenant_id`.
 */
export function pseudonymTenantKeyMigrationSql(input: PseudonymMigrationInput): string {
  const names = tableNamesOf(input);
  checkName("applicationRole", input.applicationRole);
  const role = `"${input.applicationRole}"`;
  return `create table ${names.tenantKey} (
  tenant_id text not null,
  version integer not null check (version > 0),
  ciphertext text not null,
  created_at timestamptz not null default now(),
  primary key (tenant_id, version)
);
${tenantIsolationSql(names.tenantKey)}
grant usage on schema "${input.schema}" to ${role};
grant select, insert, update, delete on ${names.tenantKey} to ${role};
`;
}
