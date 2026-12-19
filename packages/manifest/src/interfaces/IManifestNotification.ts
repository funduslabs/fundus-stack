import type { z } from "zod";
import type { notificationSchema } from "../schemas/notificationSchema.ts";

/**
 * A notification template of a manifest.
 */
export type IManifestNotification = z.infer<typeof notificationSchema>;
