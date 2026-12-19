import type { InferSelectModel } from "drizzle-orm";
import type { notificationsNotification } from "../tables/notificationsNotification.ts";

/** A stored notification. */
export interface INotification extends InferSelectModel<typeof notificationsNotification> {}
