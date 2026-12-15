import { createUuidV7 } from "@fundusstack/core";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { Notification } from "../interfaces/Notification.ts";

/**
 * Tells the receiver's open event streams that there is a new notification.
 * The message is for the realtime channel only, which may lose events: it is
 * no event of the outbox, so no webhook receives it, and the client reads the
 * notification through the API.
 */
export async function announceNotification(
  context: ApplicationContext,
  notification: Notification,
): Promise<void> {
  await context.realtime
    .publish({
      id: createUuidV7(),
      type: "platform.notification.created",
      tenantId: notification.tenantId,
      occurredAt: notification.createdAt.toISOString(),
      actor: { type: "system" },
      data: { notificationId: notification.id },
      audience: [{ kind: "user", id: notification.userId }],
    })
    .catch((error: unknown) => {
      context.logger.warn("notification not announced", { notificationId: notification.id, error });
    });
}
