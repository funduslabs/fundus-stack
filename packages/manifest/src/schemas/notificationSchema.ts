import { z } from "zod";
import { eventTypeSchema } from "./eventTypeSchema.ts";
import { localizedTextSchema } from "./localizedTextSchema.ts";

/**
 * A notification template (ADR G-0016 §6.2): which event creates it, the
 * `fields` of the event's `data` it may use, and `title`, `body` and
 * `link` with `{field}` placeholders.
 */
export const notificationSchema = z.strictObject({
  /** An event type the manifest lists. */
  event: eventTypeSchema,
  /** Top-level string or number members of the event's `data`, free of personal data. */
  fields: z.array(z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/u, "must be a field name.")).default([]),
  /** Title, up to 200 characters. */
  title: localizedTextSchema(200),
  /** Body, up to 1000 characters. */
  body: localizedTextSchema(1000),
  /** Path below `/<slug>`; a placeholder fills a whole segment. */
  link: z.string().max(1000).optional(),
});
