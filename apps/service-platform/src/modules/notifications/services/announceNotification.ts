import { attempt, createUuidV7 } from "@fundusstack/platform-sdk/core";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { INotification } from "../interfaces/INotification.ts";
import { useRealtimeHub } from "../../../clients/useRealtimeHub.ts";

/**
 * Tells the receiver's open event streams that there is a new notification.
 * The message is for the realtime channel only, which may lose events: it is
 * no event of the outbox, so no webhook receives it, and the client reads the
 * notification through the API. A failure is logged and dropped.
 *
 * @param context - The context of the work, used for logging.
 * @param notification - The new notification; only its id reaches the stream.
 */
export async function announceNotification(
  context: IWorkContext,
  notification: INotification,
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
