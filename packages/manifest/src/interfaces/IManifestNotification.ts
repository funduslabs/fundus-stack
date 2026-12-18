import type { z } from "zod";
import type { notificationSchema } from "../schemas/notificationSchema.ts";

/**
 * A notification template of a manifest (ADR G-0016 §6.2).
 */
export type IManifestNotification = z.infer<typeof notificationSchema>;
