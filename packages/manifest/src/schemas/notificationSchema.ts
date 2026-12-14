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
    fields: z.ZodOptional<z.ZodArray<z.ZodString>>;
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
  /** @deprecated The members of `data` the templates may use; absent: any. */
  fields: z.array(z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/u, "must be a field name.")).optional(),
  /** @deprecated Path below `/<slug>`; a placeholder fills a whole segment. */
  link: z.string().max(1000).optional(),
});
