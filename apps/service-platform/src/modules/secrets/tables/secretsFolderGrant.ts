import { boolean, foreignKey, index, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";
import { SECRET_RIGHTS } from "../constants/SECRET_RIGHTS.ts";
import { secretsFolder } from "./secretsFolder.ts";

/**
 * The rights given on folders of the secret store, for the lists that show
 * them. They take effect only as the SpiceDB relationships written with them.
 */
export const secretsFolderGrant = platformSchema
  .table(
    "secrets_folder_grant",
    {
      /** The tenant the grant belongs to. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The id, a UUIDv7. */
      id: uuidColumn("id").notNull(),
      /** The folder the right is given on; it reaches every folder below. */
      folderId: uuidColumn("folder_id").notNull(),
      /** The right. */
      right: text("right", { enum: SECRET_RIGHTS }).notNull(),
      /** The kind of principal that holds it. */
      subjectType: text("subject_type", { enum: ["user", "team", "service_account"] }).notNull(),
      /** The principal: a UUID, or the slug of a service of the installation for its service account. */
      subjectId: text("subject_id").notNull(),
      /** For a team: whether members of its subteams hold the right too. */
      shouldIncludeSubteams: boolean("include_subteams").notNull().default(false),
      /** When the right was given. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("secrets_folder_grant_right").on(
        table.tenantId,
        table.folderId,
        table.right,
        table.subjectType,
        table.subjectId,
      ),
      index("secrets_folder_grant_subject").on(table.tenantId, table.subjectType, table.subjectId),
      foreignKey({
        columns: [table.tenantId, table.folderId],
        foreignColumns: [secretsFolder.tenantId, secretsFolder.id],
      }).onDelete("cascade"),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
