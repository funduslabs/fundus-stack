import { z } from "zod";
import { navigationItemSchema } from "./navigationItemSchema.ts";

/** A navigation entry of the manifest, with at most one level of children. */
export const navigationEntrySchema: z.ZodObject<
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
    children: z.ZodOptional<
      z.ZodArray<
        z.ZodObject<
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
        >
      >
    >;
  },
  z.core.$strict
> = navigationItemSchema.extend({
  /** Entries below this one; they have no children of their own. */
  children: z.array(navigationItemSchema).optional(),
});
