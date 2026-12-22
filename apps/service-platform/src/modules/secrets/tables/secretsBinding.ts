import { sql } from "drizzle-orm";
import { foreignKey, index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";
import { secretsFolder } from "./secretsFolder.ts";
import { secretsSecret } from "./secretsSecret.ts";

/**
 * Which service uses which secret, and for what: an object of the service,
 * or a secret its manifest declares. A service resolves only the secrets
 * bound to it; the binding takes effect in SpiceDB (`secrets/binding`).
 * The foreign keys keep a bound secret from being deleted.
 */
export const secretsBinding = platformSchema
  .table(
    "secrets_binding",
    {
      /** The tenant the binding belongs to. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The id, a UUIDv7. */
      id: uuidColumn("id").notNull(),
      /** The folder the secret is in. */
      folderId: uuidColumn("folder_id").notNull(),
      /** The secret. */
      secretId: uuidColumn("secret_id").notNull(),
      /** The service account that uses it: the slug of a service, or the UUID of a customer service's account. */
      consumer: text("consumer").notNull(),
      /** The object of the service that needs it, such as `mcp_gateway/server:123`; empty for none. */
      object: text("object").notNull().default(""),
      /** The name under which the manifest of the service declares it; empty for none. */
      declaredName: text("declared_name").notNull().default(""),
      /** When the binding was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("secrets_binding_use").on(
        table.tenantId,
        table.consumer,
        table.object,
        table.declaredName,
        table.secretId,
      ),
      uniqueIndex("secrets_binding_declared_name")
        .on(table.tenantId, table.consumer, table.declaredName)
        .where(sql`${table.declaredName} <> ''`),
      index("secrets_binding_secret").on(table.tenantId, table.secretId),
      index("secrets_binding_folder").on(table.tenantId, table.folderId),
      foreignKey({
        columns: [table.tenantId, table.folderId],
        foreignColumns: [secretsFolder.tenantId, secretsFolder.id],
      }),
      foreignKey({
        columns: [table.tenantId, table.secretId],
        foreignColumns: [secretsSecret.tenantId, secretsSecret.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
