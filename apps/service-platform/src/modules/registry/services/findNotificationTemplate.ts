import type { ManifestNotification } from "@fundusstack/manifest";
import type { DatabaseContext } from "../../../shared/database/interfaces/DatabaseContext.ts";
import { findStoredManifest } from "../repositories/findStoredManifest.ts";

/**
 * The template with which the manifest of a product declares an event type as
 * a notification, or `undefined`. Read from the stored manifest, the last one
 * that fitted: a replica has it before it has read the products itself, so no
 * event handled right after a start is passed over.
 */
export async function findNotificationTemplate(
  context: DatabaseContext,
  input: { readonly product: string; readonly eventType: string },
): Promise<ManifestNotification | undefined> {
  const manifest = await findStoredManifest(context, input);
  return manifest?.notifications.find((notification) => notification.event === input.eventType);
}
