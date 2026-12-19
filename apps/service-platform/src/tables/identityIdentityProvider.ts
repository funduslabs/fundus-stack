import { jsonb, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "./platformSchema.ts";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "./uuidColumn.ts";

/**
 * The OpenID Connect identity providers a tenant's users sign in with
 * (single sign-on). The client secret is encrypted with the data key of the
 * tenant, bound to tenant and row. Shared beyond the identity module: the
 * organization's settings and the directory read whether single sign-on
 * keeps an active provider (`assertSsoSignInRemains`).
 */
export const identityIdentityProvider = platformSchema
  .table(
    "identity_identity_provider",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the identity provider. */
      id: uuidColumn("id").notNull(),
      /** Name shown on the sign-in screen. */
      name: text("name").notNull(),
      /** The issuer URL of the provider (OpenID Connect Discovery). */
      issuer: text("issuer").notNull(),
      /** The client id the tenant registered at the provider. */
      clientId: text("client_id").notNull(),
      /** The client secret, AES-256-GCM encrypted with the data key of the tenant. */
      clientSecret: text("client_secret").notNull(),
      /** When the client secret was last set. */
      clientSecretUpdatedAt: timestamp("client_secret_updated_at", { withTimezone: true })
        .notNull()
        .defaultNow(),
      /** The scopes the sign-in asks for; always with `openid`. */
      scopes: jsonb("scopes").$type<readonly string[]>().notNull(),
      /** Lower-case domains whose verified addresses the provider may vouch for. */
      emailDomains: jsonb("email_domains").$type<readonly string[]>().notNull(),
      /** `active`, or `disabled` (offered to nobody). */
      status: text("status", { enum: ["active", "disabled"] })
        .notNull()
        .default("active"),
      /** When the provider was added. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("identity_identity_provider_client").on(table.tenantId, table.issuer, table.clientId),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
