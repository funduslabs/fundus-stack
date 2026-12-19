import type { IJsonApiResource } from "@fundusstack/server";
import type { INotification } from "../interfaces/INotification.ts";

/** Turns a notification into its `notifications` resource, in the reader's language. */
export function toNotificationResource(notification: INotification, language: "en" | "de"): IJsonApiResource {
  return {
    type: "notifications",
    id: notification.id,
    attributes: {
      eventType: notification.eventType,
      title: notification.title[language],
      body: notification.body[language],
      ...(notification.link === null ? {} : { link: notification.link }),
      isRead: notification.isRead,
      createdAt: notification.createdAt.toISOString(),
    },
    links: { self: `/api/platform/v1/auth/notifications/${notification.id}` },
  };
}
