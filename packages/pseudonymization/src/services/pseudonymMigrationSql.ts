import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IPseudonymMigration } from "../interfaces/IPseudonymMigration.ts";
import { tenantIsolationSql } from "./tenantIsolationSql.ts";
import { checkName } from "./checkName.ts";
import { tableNamesOf } from "./tableNamesOf.ts";

/**
 * The SQL that creates the mapping tables in the product database, for a
 * custom migration (`drizzle-kit generate --custom`): the mapping,
 * the active key versions per tenant and the
 * approvals already used for a re-identification. Every table has
 * `tenant_id`, composite keys and forced row-level security on
 * `app.tenant_id`; the application role may only read and write rows.
 *
 * @param input - The schema, table prefix and application role of the mapping tables.
 * @returns The migration SQL, or `invalid_config` for a bad name.
 */
export function pseudonymMigrationSql(input: IPseudonymMigration): IResult<string, IError<"invalid_config">> {
  const checked = tableNamesOf(input);
  if (!checked.isOk) return checked;
  const role = checkName("applicationRole", input.applicationRole);
  if (!role.isOk) return role;
  const names = checked.value;
  const roleName = `"${input.applicationRole}"`;
  return ok(`create table ${names.mapping} (
  tenant_id text not null,
  pseudonym text not null check (pseudonym ~ '^psn_[0-9a-hjkmnp-tv-z]{26}$'),
  subject text not null,
  lookup text not null,
  key_version integer not null check (key_version > 0),
  created_at timestamptz not null default now(),
  primary key (tenant_id, pseudonym),
  unique (tenant_id, lookup)
);
create index on ${names.mapping} (tenant_id, key_version);
create table ${names.key} (
  tenant_id text primary key,
  current_version integer not null check (current_version > 0),
  previous_version integer check (previous_version > 0 and previous_version < current_version),
  purged_at timestamptz
);
create table ${names.reidentification} (
  tenant_id text not null,
  approval_id text not null,
  reidentified_at timestamptz not null default now(),
  primary key (tenant_id, approval_id)
);
${tenantIsolationSql(names.mapping)}
${tenantIsolationSql(names.key)}
${tenantIsolationSql(names.reidentification)}
grant usage on schema "${input.schema}" to ${roleName};
grant select, insert, update, delete on ${names.mapping}, ${names.key} to ${roleName};
grant select, insert, delete on ${names.reidentification} to ${roleName};
`);
}
