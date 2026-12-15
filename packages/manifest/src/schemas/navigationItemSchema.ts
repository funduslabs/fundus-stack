import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { nameSchema } from "./nameSchema.ts";
import { pathSchema } from "./pathSchema.ts";

/** A navigation entry without children. */
export const navigationItemSchema: z.ZodObject<
  {
    id: z.ZodString;
    label: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
    path: z.ZodString;
    icon: z.ZodString;
    permission: z.ZodOptional<z.ZodString>;
  },
  z.core.$strict
> = z.strictObject({
  /** Unique among the product's navigation entries. */
  id: z.string().regex(/^[a-z][a-z0-9_-]*$/u, "must be lower-case letters, digits, - and _."),
  /** Shown in the sidebar. */
  label: localizedTextSchema(200),
  /** Path below `/<slug>`, e.g. `/servers`. */
  path: pathSchema,
  /** Name of an icon of the `@fundusstack/ui` icon set. */
  icon: z.string().regex(/^[a-z][a-z0-9-]*$/u, "must be an icon name."),
  /** Declared permission the entry needs; absent: `use`. */
  permission: nameSchema.optional(),
});
