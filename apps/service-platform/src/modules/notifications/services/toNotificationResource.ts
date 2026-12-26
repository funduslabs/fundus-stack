import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { INotification } from "../interfaces/INotification.ts";

/**
 * Turns a notification into its `notifications` resource, in the reader's language.
 *
 * @param notification - The stored notification with its text in every language.
 * @param language - The reader's language, which picks title and body.
 * @returns The JSON:API resource of the notification.
 */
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
