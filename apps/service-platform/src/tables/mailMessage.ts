import { sql } from "drizzle-orm";
import { index, integer, pgPolicy, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { tenantIsolationPolicy } from "../repositories/tenantIsolationPolicy.ts";
import { platformSchema } from "./platformSchema.ts";
import { uuidColumn } from "./uuidColumn.ts";

/**
 * The queue of system mails (`System mails`): one row per mail until it is
 * handed over to the mail service, refused by it for good, expired or
 * replaced; it keeps no history. Sender, recipient, subject, HTML and text
 * are one ciphertext, encrypted with the data key of the tenant, or of the
 * installation for the mails of operators (`tenant_id` is then the operator
 * partition). Written in the transaction of the change the mail belongs to,
 * under `tenant_isolation`; the mail worker of any replica claims,
 * reschedules and deletes rows under `mail_worker`.
 */
export const mailMessage = platformSchema
  .table(
    "mail_message",
    {
      /** The tenant, or the operator partition. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the mail, also its `webhook-id` at the mail service. */
      id: uuidColumn("id").notNull(),
      /** The kind of mail, one of `MAIL_KINDS`. */
      kind: text("kind").notNull(),
      /** The user or operator the mail goes to, when it goes to one; its mails go with it. */
      userId: uuidColumn("user_id"),
      /** What the mail is about (a sign-in, an invitation); a newer mail of the same kind and topic replaces it. */
      topic: text("topic"),
      /** Sender, recipient, subject, HTML and text, encrypted and bound to the row. */
      content: text("content").notNull(),
      /** The language of the mail. */
      language: text("language").notNull(),
      /** When the mail expires; it is never handed over later. */
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      /** Attempts so far. */
      attempts: integer("attempts").notNull().default(0),
      /** When the next attempt is due. */
      nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }).notNull().defaultNow(),
      /** Until when the replica that claimed it holds it. */
      lockedUntil: timestamp("locked_until", { withTimezone: true }),
      /** Token of the claim that holds it; only that claim reschedules or deletes it. */
      claimToken: text("claim_token"),
      /** When the mail was written. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("mail_message_topic")
        .on(table.tenantId, table.kind, table.topic)
        .where(sql`topic is not null`),
      index("mail_message_due").on(table.nextAttemptAt),
      index("mail_message_user").on(table.tenantId, table.userId),
      tenantIsolationPolicy(),
      pgPolicy("mail_worker", {
        as: "permissive",
        for: "all",
        using: sql`current_setting('app.mail_worker', true) = 'on'`,
        withCheck: sql`current_setting('app.mail_worker', true) = 'on'`,
      }),
    ],
  )
  .enableRLS();
