import type { IManifestNotification } from "@fundusstack/platform-sdk/manifest";
import { findStoredManifest } from "../repositories/findStoredManifest.ts";

/**
 * The template with which the manifest of a product declares an event type as
 * a notification, or `undefined`. Read from the stored manifest, the last one
 * that fitted: a replica has it before it has read the products itself, so no
 * event handled right after a start is passed over.
 *
 * @param input - The slug of the product and the event type to look up.
 * @returns The notification template, or `undefined` when none is declared.
 */
export async function findNotificationTemplate(input: {
  readonly product: string;
  readonly eventType: string;
}): Promise<IManifestNotification | undefined> {
  const manifest = await findStoredManifest(input);
  return manifest?.notifications.find((notification) => notification.event === input.eventType);
}
