import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { nameSchema } from "./nameSchema.ts";

/** A tenant-wide permission a product declares besides `<slug>.use`. */
export const permissionSchema = z.strictObject({
  /** Name after the slug, e.g. `edit` for `notes.edit`. */
  name: nameSchema.refine((name) => name !== "use", "use is implicit."),
  /** Label shown to admins. */
  label: localizedTextSchema(200),
  /** What the permission allows. */
  description: localizedTextSchema(200),
});
