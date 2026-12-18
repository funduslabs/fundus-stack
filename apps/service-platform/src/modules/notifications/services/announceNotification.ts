import { attempt, createUuidV7 } from "@fundusstack/core";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { Notification } from "../interfaces/Notification.ts";
import { useRealtimeHub } from "../../../clients/useRealtimeHub.ts";

/**
 * Tells the receiver's open event streams that there is a new notification.
 * The message is for the realtime channel only, which may lose events: it is
 * no event of the outbox, so no webhook receives it, and the client reads the
 * notification through the API. A failure is logged and dropped.
 */
export async function announceNotification(
  context: ApplicationContext,
  notification: Notification,
): Promise<void> {
  const published = await attempt(() =>
    useRealtimeHub().publish({
      id: createUuidV7(),
      type: "platform.notification.created",
      tenantId: notification.tenantId,
      occurredAt: notification.createdAt.toISOString(),
      actor: { type: "system" },
      data: { notificationId: notification.id },
      audience: [{ kind: "user", id: notification.userId }],
    }),
  );
  if (!published.isOk) {
    context.logger.warn("notification not announced", {
      notificationId: notification.id,
      error: published.error,
    });
  }
}
