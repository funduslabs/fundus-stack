/**
 * Forced row-level security on `app.tenant_id` for one table.
 *
 * @param table - The quoted, schema-qualified table name.
 * @returns The SQL statements that enable the security and the policy.
 */
export function tenantIsolationSql(table: string): string {
  return `alter table ${table} enable row level security;
alter table ${table} force row level security;
create policy tenant_isolation on ${table}
  using (tenant_id = current_setting('app.tenant_id', true))
  with check (tenant_id = current_setting('app.tenant_id', true));`;
}
