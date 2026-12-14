import postgres from "postgres";
import type { SampleDatabaseInput } from "./interfaces/SampleDatabaseInput.ts";

/** The policy of every tenant table: rows of the transaction's tenant only. */
const TENANT_POLICY = "tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid";

/**
 * Creates the sample product's schema `notes` as its owner role, the way
 * a product migrates (ADR G-0011 §7.4): tenant tables with composite keys
 * and forced row-level security, the outbox table of `outboxTableSql` of
 * `@funduslabs/events-server` (copied, as products copy it),
 * and the grants of the application role, which owns nothing.
 */
export async function migrateSampleDatabase(input: SampleDatabaseInput): Promise<void> {
  const sql = postgres(input.ownerUrl, { max: 1, onnotice: () => {} });
  try {
    await sql.unsafe(`
      create schema notes;
      create table notes.notes_notebook (
        tenant_id uuid not null,
        id uuid not null,
        owner_id uuid not null,
        created_at timestamptz not null default now(),
        primary key (tenant_id, id)
      );
      create table notes.notes_page (
        tenant_id uuid not null,
        id uuid not null,
        notebook_id uuid not null,
        primary key (tenant_id, id),
        foreign key (tenant_id, notebook_id) references notes.notes_notebook (tenant_id, id) on delete cascade
      );
      create table notes.notes_received_webhook (
        tenant_id uuid not null,
        id uuid not null,
        received_at timestamptz not null default now(),
        primary key (tenant_id, id)
      );
      create table notes.notes_outbox (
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
    `);
    for (const table of ["notes_notebook", "notes_page", "notes_received_webhook", "notes_outbox"]) {
      await sql.unsafe(`
        alter table notes.${table} enable row level security;
        alter table notes.${table} force row level security;
        create policy tenant_isolation on notes.${table} using (${TENANT_POLICY}) with check (${TENANT_POLICY});
        grant select, insert, update, delete on notes.${table} to ${input.applicationRole};
      `);
    }
    await sql.unsafe(`grant usage on schema notes to ${input.applicationRole}`);
  } finally {
    await sql.end();
  }
}
