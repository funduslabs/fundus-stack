import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { notificationEventSchema } from "./notificationEventSchema.ts";
import { notificationLinkSchema } from "./notificationLinkSchema.ts";

/**
 * A notification template: which event creates it, `title` and `body`
 * with `{field}` placeholders that name members of the event's `data`, and
 * optionally the `link` to the page it is about.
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
    link: z.ZodOptional<z.ZodString>;
  },
  z.core.$strict
> = z.strictObject({
  /** The event type, `<slug>.<resource>.<event>`. */
  event: notificationEventSchema,
  /** Title, up to 200 characters. */
  title: localizedTextSchema(200),
  /** Body, up to 1000 characters. */
  body: localizedTextSchema(1000),
  /** The page it is about, below the product's pages in the console: `/notebooks/{notebook}` opens `/<slug>/notebooks/…`. */
  link: notificationLinkSchema.optional(),
});
