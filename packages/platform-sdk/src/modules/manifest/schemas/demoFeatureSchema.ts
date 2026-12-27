import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { nameSchema } from "./nameSchema.ts";

/** A feature of a product that is off in demos. */
export const demoFeatureSchema: z.ZodObject<
  {
    name: z.ZodString;
    title: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
  },
  z.core.$strict
> = z.strictObject({
  /** Name after the slug, by which the service and the module ask for it, e.g. `import_files` for `notes.import_files`. */
  name: nameSchema,
  /** What people call the feature. */
  title: localizedTextSchema(200),
});
