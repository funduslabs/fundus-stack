import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { nameSchema } from "./nameSchema.ts";
import { pathSchema } from "./pathSchema.ts";

/**
 * A command of the host's command menu (⌘K): a page of the product to open
 * and, with `action`, what that page does on arrival, such as opening a
 * dialog. The host opens `/<slug><path>?action=<action>`.
 */
export const commandSchema: z.ZodObject<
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
    action: z.ZodOptional<z.ZodString>;
    icon: z.ZodString;
    keywords: z.ZodOptional<
      z.ZodObject<
        {
          en: z.ZodString;
          de: z.ZodString;
        },
        z.core.$catchall<z.ZodString>
      >
    >;
    permission: z.ZodOptional<z.ZodString>;
  },
  z.core.$strict
> = z.strictObject({
  /** Unique among the product's commands. */
  id: z.string().regex(/^[a-z][a-z0-9_-]*$/u, "must be lower-case letters, digits, - and _."),
  /** Shown in the command menu, e.g. "Create notebook". */
  label: localizedTextSchema(200),
  /** Path below `/<slug>`, e.g. `/notebooks`. */
  path: pathSchema,
  /** Passed as `?action=<action>`; the page reads it with `useRequestedAction` of the module SDK. */
  action: z
    .string()
    .regex(/^[a-z][a-z0-9-]*$/u, "must be lower-case letters, digits and -.")
    .max(50)
    .optional(),
  /** Name of an icon of the `@fundusstack/ui` icon set. */
  icon: z.string().regex(/^[a-z][a-z0-9-]*$/u, "must be an icon name."),
  /** Further words the search matches, in every language of the label. */
  keywords: localizedTextSchema(200).optional(),
  /** Declared permission the command needs; absent: `use`. */
  permission: nameSchema.optional(),
});
