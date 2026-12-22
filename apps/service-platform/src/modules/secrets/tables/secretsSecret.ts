import { foreignKey, integer, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";
import { secretsFolder } from "./secretsFolder.ts";

/**
 * The secrets of the secret store, only the current value of each, with
 * envelope encryption: a data key of its own encrypts the value, and the
 * key of the tenant encrypts the data key. Both ciphertexts are bound to
 * tenant, folder and id, so neither works in another row.
 */
export const secretsSecret = platformSchema
  .table(
    "secrets_secret",
    {
      /** The tenant the secret belongs to. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The id, a UUIDv7. */
      id: uuidColumn("id").notNull(),
      /** The folder it is in; it never changes. */
      folderId: uuidColumn("folder_id").notNull(),
      /** The name, a valid name of an environment variable; it never changes. */
      name: text("name").notNull(),
      /** What the secret is for. */
      description: text("description").notNull().default(""),
      /** The value, encrypted with the data key. */
      value: text("value").notNull(),
      /** The data key of this secret, encrypted with the key of the tenant. */
      dataKey: text("data_key").notNull(),
      /** The HMAC of id and value that the events carry. */
      valueHmac: text("value_hmac").notNull(),
      /** 1 for the first value, one more for every replacement. */
      version: integer("version").notNull().default(1),
      /** The kind of principal that changed it last; null when that is unknown or the principal was erased. */
      updatedByType: text("updated_by_type", { enum: ["user", "service_account"] }),
      /** That principal: a UUID, or the slug of a service of the installation for its service account. */
      updatedById: text("updated_by_id"),
      /** When the secret was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When its value or description last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("secrets_secret_name").on(table.tenantId, table.folderId, table.name),
      foreignKey({
        columns: [table.tenantId, table.folderId],
        foreignColumns: [secretsFolder.tenantId, secretsFolder.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
