import { jsonb, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import type { IClientJwks } from "../../../interfaces/IClientJwks.ts";
import type { IApplicationGrantType } from "../interfaces/IApplicationGrantType.ts";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * The applications (OAuth clients) of a tenant (ADR G-0012 §7.4): what an
 * application registered about itself at `/auth/oauth/register`, the hash
 * of its client secret (confidential clients only) and whether admins
 * blocked it. The id is the `client_id`.
 */
export const oauthApplication = platformSchema
  .table(
    "oauth_application",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the application, which is also its `client_id`. */
      id: uuidColumn("id").notNull(),
      /** Name shown on the consent screen and in the lists. */
      clientName: text("client_name").notNull(),
      /** Home page of the application. */
      clientUri: text("client_uri"),
      /** Logo of the application (`https`). */
      logoUri: text("logo_uri"),
      /** The registered redirect URIs, matched exactly (the loopback port aside). */
      redirectUris: jsonb("redirect_uris").$type<readonly string[]>().notNull(),
      /** The grants it may use: `authorization_code`, `refresh_token`. */
      grantTypes: jsonb("grant_types").$type<readonly IApplicationGrantType[]>().notNull(),
      /** How it authenticates at the token endpoint; `none` for public clients. */
      tokenEndpointAuthMethod: text("token_endpoint_auth_method", {
        enum: ["none", "client_secret_basic", "private_key_jwt"],
      }).notNull(),
      /** The identity scopes it named at registration; informational. */
      scope: text("scope"),
      /** SHA-256 of the client secret; null for public clients. */
      clientSecretHash: text("client_secret_hash"),
      /** Public keys of a `private_key_jwt` client that registered them. */
      jwks: jsonb("jwks").$type<IClientJwks>(),
      /** Where the keys of a `private_key_jwt` client are fetched from instead. */
      jwksUri: text("jwks_uri"),
      /** `software_id` of the registration. */
      softwareId: text("software_id"),
      /** `software_version` of the registration. */
      softwareVersion: text("software_version"),
      /** `active`, or `blocked` by an admin for the whole organization. */
      status: text("status", { enum: ["active", "blocked"] })
        .notNull()
        .default("active"),
      /** Last time a token was issued to it. */
      lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
      /** When it registered. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it last changed. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.tenantId, table.id] }), tenantIsolationPolicy()],
  )
  .enableRLS();
