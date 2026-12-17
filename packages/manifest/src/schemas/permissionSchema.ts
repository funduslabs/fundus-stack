import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { nameSchema } from "./nameSchema.ts";

/** A tenant-wide permission a product declares besides `<slug>.use`. */
export const permissionSchema: z.ZodObject<
  {
    name: z.ZodString;
    title: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
    description: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
    isPeopleOnly: z.ZodDefault<z.ZodBoolean>;
  },
  z.core.$strict
> = z.strictObject({
  /** Name after the slug, e.g. `edit` for `notes.edit`. */
  name: nameSchema.refine((name) => name !== "use", "use is implicit."),
  /** Name shown to admins. */
  title: localizedTextSchema(200),
  /** What the permission allows. */
  description: localizedTextSchema(200),
  /** Only people may hold it: no service account, neither directly, through a role, a team nor as owner. */
  isPeopleOnly: z.boolean().default(false),
});
