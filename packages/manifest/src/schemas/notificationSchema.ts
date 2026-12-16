import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { notificationEventSchema } from "./notificationEventSchema.ts";

/**
 * A notification template: which event creates it, and `title` and `body`
 * with `{field}` placeholders that name members of the event's `data`.
 */
export const notificationSchema: z.ZodObject<
  {
    event: z.ZodString;
    title: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
    body: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
  },
  z.core.$strict
> = z.strictObject({
  /** The event type, `<slug>.<resource>.<event>`. */
  event: notificationEventSchema,
  /** Title, up to 200 characters. */
  title: localizedTextSchema(200),
  /** Body, up to 1000 characters. */
  body: localizedTextSchema(1000),
});
