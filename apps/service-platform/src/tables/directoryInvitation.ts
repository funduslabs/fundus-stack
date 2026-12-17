import { jsonb, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../shared/database/tables/platformSchema.ts";
import { tenantIsolationPolicy } from "../shared/database/tenantIsolationPolicy.ts";
import { uuidColumn } from "../shared/database/uuidColumn.ts";

/**
 * Invitations to join a tenant. The mail carries an opaque token; only its
 * hash is stored.
 */
export const directoryInvitation = platformSchema
  .table(
    "directory_invitation",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the invitation. */
      id: uuidColumn("id").notNull(),
      /** Invited address, lower case. */
      email: text("email").notNull(),
      /** SHA-256 of the token in the invitation link. */
      tokenHash: text("token_hash").notNull(),
      /** `pending`, `accepted`, `expired` or `revoked`. */
      status: text("status", { enum: ["pending", "accepted", "expired", "revoked"] })
        .notNull()
        .default("pending"),
      /** Roles the user is given on acceptance, e.g. `owner` for the owner invitation of a new tenant; deleted ones are skipped. */
      roles: jsonb("roles").$type<readonly string[]>().notNull().default([]),
      /** Teams the user joins on acceptance; deleted ones are skipped. */
      teams: jsonb("teams").$type<readonly string[]>().notNull().default([]),
      /** The user who invited; null for the owner invitation of an operator. */
      invitedBy: uuidColumn("invited_by"),
      /** The user the accepted invitation created. */
      userId: uuidColumn("user_id"),
      /** Until when the invitation can be accepted. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** When the invitation was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** When it was accepted. */
      acceptedAt: timestamp("accepted_at", { withTimezone: true }),
      /** When it was revoked. */
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("directory_invitation_token").on(table.tenantId, table.tokenHash),
      tenantIsolationPolicy(),
    ],
  )
  .enableRLS();
