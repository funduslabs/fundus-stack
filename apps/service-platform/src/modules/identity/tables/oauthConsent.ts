import { foreignKey, jsonb, primaryKey, text, timestamp, unique } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../shared/database/uuidColumn.ts";
import { oauthApplication } from "./oauthApplication.ts";

/**
 * The consents of a tenant's users (ADR G-0012 §7.5): one row per user,
 * application and product the application may act in as the user, and
 * one with no product for sign-in with Fundus, with the identity claims
 * the user agreed to share. Revoking deletes the rows.
 */
export const oauthConsent = platformSchema
  .table(
    "oauth_consent",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the consent. */
      id: uuidColumn("id").notNull(),
      /** The user who consented. */
      userId: uuidColumn("user_id").notNull(),
      /** The application. */
      applicationId: uuidColumn("application_id").notNull(),
      /** Slug of the product; null for sign-in with Fundus. */
      product: text("product"),
      /** Identity claims the user agreed to share (`openid`, `profile`, `email`); empty for product consents. */
      claims: jsonb("claims").$type<readonly string[]>().notNull(),
      /** When the user first agreed. */
      authorizedAt: timestamp("authorized_at", { withTimezone: true }).notNull().defaultNow(),
      /** Last authorization or token issued under it. */
      lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      unique("oauth_consent_subject")
        .on(table.tenantId, table.userId, table.applicationId, table.product)
        .nullsNotDistinct(),
      foreignKey({
        columns: [table.tenantId, table.applicationId],
        foreignColumns: [oauthApplication.tenantId, oauthApplication.id],
      }),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
