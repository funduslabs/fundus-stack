import { foreignKey, index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";
import { secretsSource } from "./secretsSource.ts";

/**
 * The folders of the secret store, a tree per tenant with the one root `/`.
 * Neither path nor parent ever changes, because references
 * (`secret://<folder>/<NAME>`) name the path. The rights on a folder take
 * effect in SpiceDB (`secrets/folder`).
 */
export const secretsFolder = platformSchema
  .table(
    "secrets_folder",
    {
      /** The tenant the folder belongs to. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The id, a UUIDv7. */
      id: uuidColumn("id").notNull(),
      /** The folder above; `null` only for the root. */
      parentId: uuidColumn("parent_id"),
      /** The full path, `/` for the root, such as `/payments/db`. */
      path: text("path").notNull(),
      /** The source that backs the folder and everything below; `null` for the internal store. It never changes. */
      sourceId: uuidColumn("source_id"),
      /** The path in the source the folder stands for. */
      sourcePath: text("source_path"),
      /** When the folder was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When the folder last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("secrets_folder_path").on(table.tenantId, table.path),
      index("secrets_folder_parent").on(table.tenantId, table.parentId),
      foreignKey({
        columns: [table.tenantId, table.parentId],
        foreignColumns: [table.tenantId, table.id],
      }),
      foreignKey({
        columns: [table.tenantId, table.sourceId],
        foreignColumns: [secretsSource.tenantId, secretsSource.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
