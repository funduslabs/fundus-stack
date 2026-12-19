import { foreignKey, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * The links of users to their accounts at the tenant's identity providers:
 * a single sign-on finds its user by the provider and the `sub` of the ID
 * token only. A user has at most one account per provider. The links go
 * with their provider; erasing a user deletes them too
 * (`eraseUserIdentityData`).
 */
export const identityExternalIdentity = platformSchema
  .table(
    "identity_external_identity",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** The identity provider. */
      identityProviderId: uuidColumn("identity_provider_id").notNull(),
      /** The `sub` of the provider's ID tokens. */
      subject: text("subject").notNull(),
      /** The user. */
      userId: uuidColumn("user_id").notNull(),
      /** When the account was linked. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** The last single sign-on with it. */
      lastUsedAt: timestamp("last_used_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.identityProviderId, table.subject] }),
      uniqueIndex("identity_external_identity_user").on(
        table.tenantId,
        table.userId,
        table.identityProviderId,
      ),
      foreignKey({
        columns: [table.tenantId, table.identityProviderId],
        foreignColumns: [identityIdentityProvider.tenantId, identityIdentityProvider.id],
      }).onDelete("cascade"),
      foreignKey({
        columns: [table.tenantId, table.userId],
        foreignColumns: [directoryUser.tenantId, directoryUser.id],
      }).onDelete("cascade"),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
