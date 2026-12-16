import { type IError, type IResult, ok } from "@fundusstack/core";
import type { OutboxTableInput } from "./interfaces/OutboxTableInput.ts";
import { checkedTableName } from "./statements/checkedTableName.ts";

/**
 * The SQL that creates a product's outbox table and its indexes, for the
 * product to copy into its own migrations (it owns the table, its
 * row-level security and its grants; ADR G-0011 §7.4). The columns are
 * what `defineOutbox` and `createOutboxDispatcher` read and write.
 *
 * @param input - The table name.
 * @returns The SQL, or `invalid_config` for a table name that is no plain `<schema>.<table>`.
 */
export function outboxTableSql(input: OutboxTableInput): IResult<string, IError<"invalid_config">> {
  const checked = checkedTableName(input.table);
  if (!checked.isOk) return checked;
  const table = checked.value;
  const name = table.slice(table.lastIndexOf(".") + 1);
  return ok(`create table ${table} (
  tenant_id uuid not null,
  id uuid not null,
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'processed', 'dead')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  locked_until timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  position bigint generated always as identity,
  primary key (tenant_id, id)
);
create index ${name}_pending on ${table} (available_at) where status = 'pending';
create index ${name}_pending_position on ${table} (tenant_id, position) where status = 'pending';
create index ${name}_processed on ${table} (processed_at) where status = 'processed';
`);
}
