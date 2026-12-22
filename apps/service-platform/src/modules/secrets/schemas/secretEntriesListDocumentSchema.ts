import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { secretEntriesAttributesSchema } from "./secretEntriesAttributesSchema.ts";

/** The OpenAPI component `SecretEntriesListDocument`. */
export const secretEntriesListDocumentSchema = z.object({
  data: z.array(
    z.object({
      type: z.literal("secret-entries"),
      id: idSchema,
      attributes: secretEntriesAttributesSchema,
    }),
  ),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
