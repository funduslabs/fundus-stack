import type { EventEnvelope } from "@fundusstack/core";
import type { ManifestNotification } from "@fundusstack/manifest";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";

/**
 * An event of the outbox to create notifications for.
 */
export interface CreateNotificationsInput {
  /** The event. */
  readonly event: EventEnvelope;
  /** The notification the stored manifest of a product declares for an event type; registry's `findNotificationTemplate`, passed in by the outbox consumers. */
  readonly findNotificationTemplate: (
    context: DatabaseContext,
    input: { readonly product: string; readonly eventType: string },
  ) => Promise<ManifestNotification | undefined>;
}
