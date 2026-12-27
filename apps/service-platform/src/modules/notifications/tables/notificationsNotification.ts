import type { ILocalizedText } from "@fundusstack/platform-sdk/manifest";
import { boolean, index, jsonb, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import { notificationPurgePolicies } from "../../../repositories/notificationPurgePolicies.ts";
import { tenantIsolationPolicy } from "../../../repositories/tenantIsolationPolicy.ts";
import { uuidColumn } from "../../../tables/uuidColumn.ts";

/**
 * The in-app notifications, one per receiver of an event a manifest declares
 * as a notification. Title and body are kept in every language of the
 * template, placeholders filled in, so a notification stays readable when the
 * manifest changes and in whatever language its reader chooses later.
 * Deleted after `durations.notificationRetention`, of every tenant at once
 * under `notificationPurgePolicies`.
 */
export const notificationsNotification = platformSchema
  .table(
    "notifications_notification",
    {
      /** The tenant. */
      tenantId: uuidColumn("tenant_id").notNull(),
      /** Id of the notification. */
      id: uuidColumn("id").notNull(),
      /** The receiver. */
      userId: uuidColumn("user_id").notNull(),
      /** The event the notification was created from; one per event and receiver. */
      eventId: uuidColumn("event_id").notNull(),
      /** The type of that event. */
      eventType: text("event_type").notNull(),
      /** The title by language. */
      title: jsonb("title").$type<ILocalizedText>().notNull(),
      /** The body by language. */
      body: jsonb("body").$type<ILocalizedText>().notNull(),
      /** The path in the console of what it is about, `/<slug>/…`; `null` when the template names none. */
      link: text("link"),
      /** Whether the receiver marked it as read. */
      isRead: boolean("read").notNull().default(false),
      /** When it was created. */
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
      primaryKey({ columns: [table.tenantId, table.id] }),
      uniqueIndex("notifications_notification_event").on(table.tenantId, table.userId, table.eventId),
      index("notifications_notification_user").on(table.tenantId, table.userId, table.createdAt),
      tenantIsolationPolicy(),
      ...notificationPurgePolicies(),
    ],
  )
  .enableRLS();
