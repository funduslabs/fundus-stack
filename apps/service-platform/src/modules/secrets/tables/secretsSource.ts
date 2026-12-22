import { boolean, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * The secret sources of each tenant: systems of the customer, or ready-made
 * integrations, that hold secrets the platform reads on demand. Nothing a
 * source holds is stored, not even names.
 */
export const secretsSource = platformSchema
  .table(
    "secrets_source",
    {
      /** The tenant the source belongs to. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The id, a UUIDv7. */
      id: uuidColumn("id").notNull(),
      /** The slug; it never changes. */
      slug: text("slug").notNull(),
      /** The name people see. */
      name: text("name").notNull(),
      /** The URL the contract is served below, without a trailing slash; the `aud` of every call. */
      url: text("url").notNull(),
      /** Whether the source asks for the client certificate of the tenant. */
      isMtlsEnabled: boolean("is_mtls_enabled").notNull().default(false),
      /** Where people configure the source. */
      configurationUrl: text("configuration_url"),
      /** When the source was registered. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed; values cached before are not used after. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("secrets_source_slug").on(table.tenantId, table.slug),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
