import type { PseudonymMigrationInput } from "./interfaces/PseudonymMigrationInput.ts";
import { checkName, tableNamesOf } from "./tableNamesOf.ts";
import { tenantIsolationSql } from "./tenantIsolationSql.ts";

/**
 * The SQL that creates the erasure journal `<prefix>_erasure` (ADR 0013
 * §5.3), for a database outside the product database's backups. Entries
 * are never updated, so the application role may only insert, read and
 * delete them.
 */
export function erasureJournalMigrationSql(input: PseudonymMigrationInput): string {
  const names = tableNamesOf(input);
  checkName("applicationRole", input.applicationRole);
  const role = `"${input.applicationRole}"`;
  return `create table ${names.erasure} (
  tenant_id text not null,
  key_version integer not null check (key_version > 0),
  lookup text not null,
  erased_at timestamptz not null,
  primary key (tenant_id, key_version, lookup)
);
${tenantIsolationSql(names.erasure)}
grant usage on schema "${input.schema}" to ${role};
grant select, insert, delete on ${names.erasure} to ${role};
`;
}
