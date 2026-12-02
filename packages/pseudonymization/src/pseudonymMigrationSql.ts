import type { PseudonymMigrationInput } from "./interfaces/PseudonymMigrationInput.ts";
import { tenantIsolationSql } from "./tenantIsolationSql.ts";
import { checkName, tableNamesOf } from "./tableNamesOf.ts";

/**
 * The SQL that creates the mapping tables in the product database, for a
 * custom migration (`drizzle-kit generate --custom`): the mapping
 * (ADR 0013 §1.2), the active key versions per tenant (§6) and the
 * approvals already used for a re-identification. Every table has
 * `tenant_id`, composite keys and forced row-level security on
 * `app.tenant_id`; the application role may only read and write rows.
 */
export function pseudonymMigrationSql(input: PseudonymMigrationInput): string {
  const names = tableNamesOf(input);
  checkName("applicationRole", input.applicationRole);
  const role = `"${input.applicationRole}"`;
  return `create table ${names.mapping} (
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
grant usage on schema "${input.schema}" to ${role};
grant select, insert, update, delete on ${names.mapping}, ${names.key} to ${role};
grant select, insert, delete on ${names.reidentification} to ${role};
`;
}
